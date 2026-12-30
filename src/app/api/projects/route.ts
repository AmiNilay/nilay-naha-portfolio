import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import { revalidatePublicPages } from "@/lib/server/revalidate";
import { cachedPublic } from "@/lib/server/publicCache";
import { audit, writeErrorResponse } from "@/lib/server/audit";
import { includeDrafts, PUBLISHED_PROJECT } from "@/lib/server/visibility";
import { canonicalIframe, extractDriveId } from "@/lib/driveMedia";
import Project from "@/models/Project";
import { processContent } from "@/lib/server/markdownProcessor";
import { rateLimit, MINUTE } from "@/lib/rateLimit";
import { uploadToGithub, uploadFailedResponse } from "@/lib/server/githubUpload";
import { deleteUnusedAsset } from "@/lib/server/assets";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const formatGDriveUrl = (url: string | null) => {
  if (!url) return "";
  // A #gif / #video hint says what the file is; keep the link as pasted.
  if (/#(gif|video)$/i.test(url)) return url;
  // Pasted embed code: keep only an allow-listed iframe src (never raw HTML).
  if (url.includes("<iframe")) return canonicalIframe(url);
  // Only Drive links are rewritten; other URLs often contain long file names.
  const id = extractDriveId(url);
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1000` : url;
};

// Case-study / evaluation fields. Text fields arrive as strings; metrics and
// evaluation arrive as JSON strings. Only keys present in the form are returned,
// so a PUT that omits them leaves stored values untouched.
const CASE_STUDY_TEXT = ["problem", "approach", "results"] as const;

const parseJson = (raw: FormDataEntryValue | null) => {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

function caseStudyFields(formData: FormData) {
  const out: Record<string, unknown> = {};
  for (const key of CASE_STUDY_TEXT) {
    if (formData.has(key)) out[key] = (formData.get(key) as string) || "";
  }
  if (formData.has("metrics")) {
    const metrics = parseJson(formData.get("metrics"));
    out.metrics = Array.isArray(metrics)
      ? metrics
          .filter((m) => m && (m.label || m.value))
          .map((m) => ({ label: String(m.label || ""), value: String(m.value || ""), hint: String(m.hint || "") }))
      : [];
  }
  if (formData.has("evaluation")) {
    const e = parseJson(formData.get("evaluation")) || {};
    out.evaluation = {
      dataset: String(e.dataset || ""),
      method: String(e.method || ""),
      results: String(e.results || ""),
      benchmarks: Array.isArray(e.benchmarks)
        ? e.benchmarks
            .filter((b: any) => b && b.name && Number.isFinite(Number(b.score)))
            .map((b: any) => ({
              name: String(b.name),
              score: Number(b.score),
              ...(b.baseline !== "" && b.baseline != null && Number.isFinite(Number(b.baseline)) && { baseline: Number(b.baseline) }),
            }))
        : [],
    };
  }
  return out;
}

/** A half-filled benchmark row would be saved as 0 or silently dropped, so it is rejected. */
function incompleteBenchmark(formData: FormData) {
  const rows = (parseJson(formData.get("evaluation")) as any)?.benchmarks;
  const blank = (v: unknown) => v === undefined || v === null || String(v).trim() === "";
  const bad = Array.isArray(rows) && rows.some((b) => b && blank(b.name) !== blank(b.score));
  return bad ? NextResponse.json({ error: "Each benchmark needs both a name and a score." }, { status: 400 }) : null;
}

// Public catalog (no drafts), served from the data cache.
const getPublicProjects = cachedPublic("projects", async () => {
  await connectToDB();
  return Project.find(PUBLISHED_PROJECT).sort({ publishDate: -1, createdAt: -1 }).lean();
});

export async function GET(req: Request  ) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const id = searchParams.get("id");
    // Drafts only for admin screens (?all=1 + admin cookie).
    const drafts = await includeDrafts(req);
    if (!slug && !id && !drafts) return NextResponse.json({ projects: await getPublicProjects() });

    await connectToDB();
    const scope = drafts ? {} : PUBLISHED_PROJECT;

    if (slug) {
      const project = await Project.findOne({ slug, ...scope });
      if (!project) return NextResponse.json({ error: "Not Found" }, { status: 404 });
      // ?render=1 → also return the description as sanitized HTML for the client fallback.
      if (searchParams.get("render") === "1") {
        const limited = rateLimit(req, "project-render", 60, MINUTE);
        if (limited) return limited;
        return NextResponse.json({ project, html: await processContent(project.description || project.content || "") });
      }
      return NextResponse.json({ project });
    }

    if (id) {
      const project = id.match(/^[0-9a-fA-F]{24}$/) 
        ? await Project.findOne({ _id: id, ...scope }) 
        : await Project.findOne({ slug: id, ...scope });
      return project ? NextResponse.json({ project }) : NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const projects = await Project.find(scope).sort({ publishDate: -1, createdAt: -1 });
    return NextResponse.json({ projects: projects || [] });
  } catch (error: any) {
    console.error("GET Projects Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  let uploaded = ""; // removed again if the save fails
  try {
    await connectToDB();
    const formData = await req.formData();
    
    const title = formData.get("title") as string;
    const slug = formData.get("slug") as string;
    const description = formData.get("description") as string;
    const githubLink = formData.get("githubLink") as string;
    const liveLink = formData.get("liveLink") as string;
    const appLink = formData.get("appLink") as string;
    const tagsString = formData.get("tags") as string;
    const publishDate = formData.get("publishDate") as string;
    const role = formData.get("role") as string;
    const status = formData.get("status") as string;
    const frameStyle = formData.get("frameStyle") as string;
    const featured = formData.get("featured") === "true";
    const gDriveImage = formData.get("gDriveImage") as string;
    const relatedBlog = formData.get("relatedBlog") as string; // ✅ Extract
    const demoEmbed = formData.get("demoEmbed") as string;
    const imageFile = formData.get("image") as File;

    const rejected = incompleteBenchmark(formData);
    if (rejected) return rejected;
    if (slug && (await Project.exists({ slug }))) return NextResponse.json({ error: "Slug already exists." }, { status: 400 });

    let imageUrl = "";
    if (imageFile && typeof imageFile !== "string" && imageFile.size > 0) {
      const uploadedUrl = await uploadToGithub(imageFile);
      if (!uploadedUrl) return uploadFailedResponse();
      imageUrl = uploaded = uploadedUrl;
    }

    const newProject = await Project.create({
      title, slug, description, image: imageUrl, githubLink, liveLink, appLink,
      role, status, frameStyle, featured,
      gDriveImage: formatGDriveUrl(gDriveImage),
      relatedBlog: relatedBlog || "", // ✅ Save
      demoEmbed: demoEmbed || "",
      publishDate: publishDate ? new Date(publishDate) : new Date(),
      tags: tagsString ? tagsString.split(",").map(t => t.trim()).filter(Boolean) : [],
      ...caseStudyFields(formData),
    });

    revalidatePublicPages();
    await audit(req, { actor: "admin", action: "project.create" });
    return NextResponse.json({ project: newProject }, { status: 201 });
  } catch (error: any) {
    await deleteUnusedAsset(uploaded);
    return writeErrorResponse(error, "Failed to create project", "POST Projects");
  }
}

export async function PUT(req: Request) {
  let uploaded = "";
  try {
    await connectToDB();
    const formData = await req.formData();
    const id = formData.get("id") as string;

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    // Required fields may be changed but not blanked: say so instead of keeping the old text.
    const blank = ["title", "slug", "description"].find((k) => formData.has(k) && !String(formData.get(k)).trim());
    if (blank) return NextResponse.json({ error: `The ${blank} cannot be empty.` }, { status: 400 });

    const project = id.match(/^[0-9a-fA-F]{24}$/) 
      ? await Project.findById(id) 
      : await Project.findOne({ slug: id });

    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const rejected = incompleteBenchmark(formData);
    if (rejected) return rejected;
    const newSlug = formData.get("slug");
    if (newSlug && newSlug !== project.slug && (await Project.exists({ slug: String(newSlug), _id: { $ne: project._id } }))) {
      return NextResponse.json({ error: "Slug already exists." }, { status: 400 });
    }

    project.title = formData.get("title") || project.title;
    project.slug = formData.get("slug") || project.slug;
    project.description = formData.get("description") || project.description;
    // Optional fields: present in the form → saved as sent, so they can be cleared.
    for (const key of ["githubLink", "liveLink", "appLink", "role"] as const) {
      if (formData.has(key)) project[key] = ((formData.get(key) as string) || "").trim();
    }
    project.status = formData.get("status") || project.status;
    project.frameStyle = formData.get("frameStyle") || project.frameStyle;
    
    if (formData.has("featured")) project.featured = formData.get("featured") === "true";
    if (formData.has("relatedBlog")) project.relatedBlog = formData.get("relatedBlog") as string; // ✅ Update
    if (formData.has("demoEmbed")) project.demoEmbed = formData.get("demoEmbed") as string;
    
    const gDriveImage = formData.get("gDriveImage") as string;
    if (gDriveImage !== null) project.gDriveImage = formatGDriveUrl(gDriveImage);

    const publishDate = formData.get("publishDate") as string;
    if (publishDate) project.publishDate = new Date(publishDate);
    
    if (formData.has("tags")) {
      const tagsString = (formData.get("tags") as string) || "";
      project.tags = tagsString.split(",").map((t: string) => t.trim()).filter(Boolean);
    }

    project.set(caseStudyFields(formData));

    const imageFile = formData.get("image") as File | string | null;
    const oldImage = project.image;
    if (imageFile && typeof imageFile !== "string" && imageFile.size > 0) {
      const newImageUrl = await uploadToGithub(imageFile);
      if (!newImageUrl) return uploadFailedResponse();
      project.image = uploaded = newImageUrl;
    } else if (imageFile === "") {
      // Editor sends image="" when the uploaded image was removed.
      project.image = "";
    }

    await project.save();
    // Delete the replaced/removed asset only after the new state is saved.
    if (oldImage && oldImage !== project.image) await deleteUnusedAsset(oldImage);

    revalidatePublicPages();
    await audit(req, { actor: "admin", action: "project.update" });
    return NextResponse.json({ project }, { status: 200 });
  } catch (error: any) {
    await deleteUnusedAsset(uploaded);
    return writeErrorResponse(error, "Failed to update project", "PUT Projects");
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    const deleted = id.match(/^[0-9a-fA-F]{24}$/)
      ? await Project.findByIdAndDelete(id)
      : await Project.findOneAndDelete({ slug: id });
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Remove the image from the assets repo too (no-op for non-GitHub URLs).
    if (deleted?.image) await deleteUnusedAsset(deleted.image);
    revalidatePublicPages();
    await audit(req, { actor: "admin", action: "project.delete" });
    return NextResponse.json({ message: "Deleted" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
