import "server-only";
import { revalidatePublicPages } from "@/lib/server/revalidate";
import Project from "@/models/Project";
import Post from "@/models/Post";
import About from "@/models/About";
import Hero from "@/models/Hero";
import { pickFields } from "@/lib/server/audit";
import { deleteUnusedAsset } from "@/lib/server/assets";
import { deleteReplacedHeroAssets, dropReplacedUploads, resumeLink } from "@/lib/server/heroAssets";
import { sanitizeHeroHtml } from "@/lib/server/markdownProcessor";
import { canonicalIframe } from "@/lib/driveMedia";
import { readMinutes } from "@/lib/content";
import type { Json, McpTool } from "@/lib/server/mcpProtocol";

/**
 * Admin tools exposed over MCP (see src/app/api/mcp/route.ts).
 * Each tool mirrors an admin-panel action and revalidates public pages on writes.
 */

const str = (description: string) => ({ type: "string", description });

const PROJECT_FIELDS: Json = {
  title: str("Project title"),
  slug: str("URL slug, e.g. speed-test-app"),
  description: str("Markdown description / case study"),
  tags: { type: "array", items: { type: "string" }, description: "Tech stack / tags" },
  githubLink: str("Source code URL"),
  liveLink: str("Live demo URL"),
  appLink: str("App store / download URL"),
  role: str("Nilay's role on the project"),
  status: str('"Published" or "Draft"'),
  image: str("Cover image URL"),
  gDriveImage: str("Google Drive share link for the cover image"),
  featured: { type: "boolean" },
  publishDate: str("ISO date"),
  relatedBlog: str("Related blog post: its MongoDB _id or slug (stored as the _id)"),
  demoEmbed: str("Interactive demo URL (StackBlitz, CodeSandbox, CodePen, Hugging Face Space, Replit, YouTube or deployed app)"),
  problem: str("Case study: the problem solved (markdown)"),
  approach: str("Case study: architecture and key decisions (markdown)"),
  results: str("Case study: measured outcome (markdown)"),
  metrics: {
    type: "array",
    description: 'Headline impact metrics, e.g. {label:"Latency", value:"120 ms", hint:"p95"}',
    items: { type: "object", properties: { label: { type: "string" }, value: { type: "string" }, hint: { type: "string" } }, required: ["label", "value"] },
  },
  evaluation: {
    type: "object",
    description: "ML/LLM evaluation showcase",
    properties: {
      dataset: { type: "string" },
      method: { type: "string" },
      results: { type: "string", description: "Findings (markdown)" },
      benchmarks: {
        type: "array",
        items: {
          type: "object",
          properties: { name: { type: "string" }, score: { type: "number" }, baseline: { type: "number" } },
          required: ["name", "score"],
        },
      },
    },
  },
};

const POST_FIELDS: Json = {
  title: str("Article title"),
  slug: str("URL slug"),
  excerpt: str("Short summary"),
  content: str("Markdown body (KaTeX supported)"),
  coverImage: str("Cover image URL"),
  gDriveImage: str("Google Drive share link for the cover image"),
  category: str("Category"),
  tags: { type: "array", items: { type: "string" } },
  published: { type: "boolean", description: "true makes it public" },
  readTime: str('Minutes to read, digits only, e.g. "5"'),
  relatedProject: str("Related project: its MongoDB _id or slug"),
};

// Keeps letters and marks of any script, so a Bengali title still gets a slug.
const NOT_SLUG = new RegExp("[^\\p{L}\\p{M}\\p{N}]+", "gu");
const slugify = (s: string) =>
  s.toLowerCase().trim().replace(NOT_SLUG, "-").replace(/^-+|-+$/g, "") || `item-${Date.now().toString(36)}`;

const driveThumb = (url?: string) => {
  if (!url) return "";
  // A #gif / #video hint says what the file is; keep the link as pasted.
  if (/#(gif|video)$/i.test(url)) return url;
  if (url.includes("<iframe")) return canonicalIframe(url); // allow-listed src only
  const id = url.match(/[-\w]{25,}/)?.[0];
  return id && url.includes("drive.google.com") ? `https://drive.google.com/thumbnail?id=${id}&sz=w1000` : url;
};

const pick = (args: Json, fields: Json) =>
  Object.fromEntries(Object.keys(fields).filter((k) => args[k] !== undefined).map((k) => [k, args[k]]));

const byIdOrSlug = (id: string) => {
  // Arguments are not type-checked upstream: an object here would be a query operator.
  if (typeof id !== "string" || !id) throw new Error("id must be a non-empty string");
  return /^[0-9a-fA-F]{24}$/.test(id) ? { _id: id } : { slug: id };
};

/** Read time is stored as a bare number of minutes; the pages add "min read". */
const minutes = (value: unknown, content?: string) =>
  String(parseInt(String(value ?? ""), 10) || (content ? readMinutes(content) : 1));

/**
 * The site resolves Project.relatedBlog by _id only (admin editor stores the id),
 * so a slug from an agent is converted here; unknown slugs fail loudly instead
 * of saving a link that silently never renders.
 */
async function resolveRelatedBlog(data: Json) {
  const ref = data.relatedBlog;
  if (!ref || /^[0-9a-fA-F]{24}$/.test(ref)) return;
  const post: any = await Post.findOne({ slug: String(ref) }, "_id").lean();
  if (!post) throw new Error(`relatedBlog: no blog post with slug "${ref}"`);
  data.relatedBlog = String(post._id);
}

const idArg = { id: str("MongoDB _id or slug") };

/** A missing item is an error, not a successful `null`. */
function found<T>(doc: T | null, kind: string, id: string): T {
  if (!doc) throw new Error(`No ${kind} with id or slug "${id}"`);
  return doc;
}

/**
 * Top-level schema fields of a singleton model (About / Hero), used to whitelist
 * `fields` from agents. pickFields() also strips Mongo operators ($set, $unset…)
 * and dotted keys, so an agent (or injected text) can only set real fields.
 */
const schemaFields = (model: any) =>
  Object.keys(model.schema.paths)
    .map((p) => p.split(".")[0])
    .filter((p) => !["_id", "__v", "createdAt", "updatedAt"].includes(p));

const safeFields = (model: any, fields: unknown) => {
  const body = pickFields(fields, schemaFields(model));
  if (!Object.keys(body).length) throw new Error(`No valid fields. Allowed: ${schemaFields(model).join(", ")}`);
  return body;
};

const UPDATE_OPTS = { new: true, runValidators: true } as const;

/** Agents type statuses freely; store the spelling the site and admin use. */
const tidyStatus = (data: Json) => {
  const known = ["Draft", "Published", "Archived"].find((s) => s.toLowerCase() === String(data.status ?? "").trim().toLowerCase());
  if (known) data.status = known;
};

async function write<T>(fn: () => Promise<T>): Promise<T> {
  const result = await fn();
  revalidatePublicPages();
  return result;
}

export const MCP_TOOLS: McpTool[] = [
  {
    name: "list_projects",
    description: "List all portfolio projects (drafts included) with id, title, slug, status and tags.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    run: async () =>
      Project.find({}, "title slug status tags featured publishDate").sort({ publishDate: -1 }).lean(),
  },
  {
    name: "get_project",
    description: "Get one project in full.",
    inputSchema: { type: "object", properties: idArg, required: ["id"] },
    annotations: { readOnlyHint: true },
    run: async ({ id }) => found(await Project.findOne(byIdOrSlug(id)).lean(), "project", id),
  },
  {
    name: "create_project",
    description: "Create a project. Slug is derived from the title if omitted. Status defaults to Published.",
    inputSchema: { type: "object", properties: PROJECT_FIELDS, required: ["title", "description"] },
    run: (args) =>
      write(async () => {
        const data = pick(args, PROJECT_FIELDS);
        data.slug = data.slug || slugify(data.title);
        tidyStatus(data);
        if (data.gDriveImage) data.gDriveImage = driveThumb(data.gDriveImage);
        if (data.publishDate) data.publishDate = new Date(data.publishDate);
        await resolveRelatedBlog(data);
        return Project.create(data);
      }),
  },
  {
    name: "update_project",
    description: "Update fields of an existing project. Only the fields you pass change.",
    inputSchema: { type: "object", properties: { ...idArg, ...PROJECT_FIELDS }, required: ["id"] },
    run: (args) =>
      write(async () => {
        const data = pick(args, PROJECT_FIELDS);
        tidyStatus(data);
        if (data.gDriveImage) data.gDriveImage = driveThumb(data.gDriveImage);
        if (data.publishDate) data.publishDate = new Date(data.publishDate);
        await resolveRelatedBlog(data);
        return found(await Project.findOneAndUpdate(byIdOrSlug(args.id), { $set: data }, UPDATE_OPTS).lean(), "project", args.id);
      }),
  },
  {
    name: "delete_project",
    description: "Permanently delete a project.",
    inputSchema: { type: "object", properties: idArg, required: ["id"] },
    annotations: { destructiveHint: true },
    run: (args) =>
      write(async () => {
        const deleted: any = found(await Project.findOneAndDelete(byIdOrSlug(args.id)).lean(), "project", args.id);
        // Keep the assets repo in sync (no-op for non-GitHub URLs).
        if (deleted?.image) await deleteUnusedAsset(deleted.image);
        return deleted;
      }),
  },
  {
    name: "list_posts",
    description: "List all blog posts (drafts included) with id, title, slug and published flag.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    run: async () => Post.find({}, "title slug published category tags createdAt").sort({ createdAt: -1 }).lean(),
  },
  {
    name: "get_post",
    description: "Get one blog post in full.",
    inputSchema: { type: "object", properties: idArg, required: ["id"] },
    annotations: { readOnlyHint: true },
    run: async ({ id }) => found(await Post.findOne(byIdOrSlug(id)).lean(), "post", id),
  },
  {
    name: "create_post",
    description: "Create a blog post. Saved as a draft unless published is true.",
    inputSchema: { type: "object", properties: POST_FIELDS, required: ["title", "content"] },
    run: (args) =>
      write(() => {
        const data = pick(args, POST_FIELDS);
        data.slug = data.slug || slugify(data.title);
        if (data.gDriveImage) data.gDriveImage = driveThumb(data.gDriveImage);
        if (data.readTime !== undefined || data.content) data.readTime = minutes(data.readTime, data.content);
        return Post.create(data);
      }),
  },
  {
    name: "update_post",
    description: "Update fields of a blog post (set published: true to publish it).",
    inputSchema: { type: "object", properties: { ...idArg, ...POST_FIELDS }, required: ["id"] },
    run: (args) =>
      write(async () => {
        const data = pick(args, POST_FIELDS);
        if (data.gDriveImage) data.gDriveImage = driveThumb(data.gDriveImage);
        if (data.readTime !== undefined || data.content) data.readTime = minutes(data.readTime, data.content);
        return found(await Post.findOneAndUpdate(byIdOrSlug(args.id), { $set: data }, UPDATE_OPTS).lean(), "post", args.id);
      }),
  },
  {
    name: "delete_post",
    description: "Permanently delete a blog post.",
    inputSchema: { type: "object", properties: idArg, required: ["id"] },
    annotations: { destructiveHint: true },
    run: (args) =>
      write(async () => {
        const deleted: any = found(await Post.findOneAndDelete(byIdOrSlug(args.id)).lean(), "post", args.id);
        if (deleted?.coverImage) await deleteUnusedAsset(deleted.coverImage);
        return deleted;
      }),
  },
  {
    name: "get_about",
    description: "Get the About page document (bio, skills, experience, education, certifications).",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    run: async () => About.findOne({}).lean(),
  },
  {
    name: "update_about",
    description:
      "Update top-level fields of the About document. Array fields (experience, skills, …) are replaced whole, so read with get_about first.",
    inputSchema: { type: "object", properties: { fields: { type: "object", description: "Fields to set" } }, required: ["fields"] },
    run: (args) =>
      write(() => About.findOneAndUpdate({}, { $set: safeFields(About, args.fields) }, { ...UPDATE_OPTS, upsert: true }).lean()),
  },
  {
    name: "get_hero",
    description: "Get the home page hero (headline, intro, social links, resume).",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    run: async () => Hero.findOne({}).lean(),
  },
  {
    name: "update_hero",
    description: "Update top-level fields of the home page hero. Read with get_hero first.",
    inputSchema: { type: "object", properties: { fields: { type: "object", description: "Fields to set" } }, required: ["fields"] },
    run: (args) =>
      write(async () => {
        const data: Json = safeFields(Hero, args.fields);
        if (typeof data.gDriveProfilePic === "string") data.gDriveProfilePic = data.gDriveProfilePic.trim();
        if (typeof data.gDriveResume === "string") data.gDriveResume = resumeLink(data.gDriveResume.trim());
        const current: any = await Hero.findOne({}).lean();
        dropReplacedUploads(data, current);
        const updated = await Hero.findOneAndUpdate({}, { $set: sanitizeHeroHtml(data) }, { ...UPDATE_OPTS, upsert: true }).lean();
        await deleteReplacedHeroAssets(data, current);
        return updated;
      }),
  },
];
