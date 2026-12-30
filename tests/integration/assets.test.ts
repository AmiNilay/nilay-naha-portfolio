import { beforeEach, describe, expect, it, vi } from "vitest";
import { PUT as putAbout } from "@/app/api/about/route";
import { PUT as putHero } from "@/app/api/hero/route";
import { POST as createPost } from "@/app/api/blog/route";
import { POST as createProject } from "@/app/api/projects/route";
import { deleteUnusedAsset } from "@/lib/server/assets";
import { deleteFromGithub, uploadToGithub } from "@/lib/server/githubUpload";
import { MCP_TOOLS } from "@/lib/server/mcpTools";
import About from "@/models/About";
import AuditLog from "@/models/AuditLog";
import Chatbot from "@/models/Chatbot";
import Hero from "@/models/Hero";
import Post from "@/models/Post";
import Project from "@/models/Project";
import Testimonial from "@/models/Testimonial";
import { request } from "./helpers";

const URL_ = "https://raw.githubusercontent.com/test/assets/main/uploads/1700000000000-me.png";
const UPLOADED = "https://raw.githubusercontent.com/test/assets/main/file.png"; // what the mock returns
const tool = (name: string) => MCP_TOOLS.find((t) => t.name === name)!;

beforeEach(() => {
  vi.mocked(deleteFromGithub).mockClear();
});

describe("a file still in use is never deleted", () => {
  const post = { title: "T", slug: "s", content: "c" };
  const project = { title: "P", slug: "p", description: "d" };

  it.each<[string, () => Promise<unknown>]>([
    ["post cover", () => Post.create({ ...post, coverImage: URL_ })],
    ["post Drive field", () => Post.create({ ...post, gDriveImage: URL_ })],
    ["post body", () => Post.create({ ...post, content: `![a](${URL_})` })],
    ["project case study", () => Project.create({ ...project, evaluation: { results: URL_ } })],
    ["project live link", () => Project.create({ ...project, liveLink: URL_ })],
    ["home photo link", () => Hero.create({ gDriveProfilePic: URL_ })],
    ["home résumé link", () => Hero.create({ gDriveResume: URL_ })],
    ["about photo", () => About.create({ gDriveProfilePic: URL_ })],
    ["about certificate", () => About.create({ certifications: [{ url: URL_ }] })],
    ["testimonial avatar", () => Testimonial.create({ name: "N", quote: "Q", avatarUrl: URL_ })],
    ["chatbot answer", () => Chatbot.create({ keywords: ["k"], answer: `See ${URL_}` })],
    ["chatbot link", () => Chatbot.create({ keywords: ["k"], answer: "a", links: [{ label: "l", url: URL_ }] })],
    ["another spelling of the link", () => Post.create({ ...post, content: URL_.replace("/main/", "/refs/heads/main/") + "?raw=true" })],
  ])("keeps it for a %s", async (_name, use) => {
    await use();
    await deleteUnusedAsset(URL_);
    expect(deleteFromGithub).not.toHaveBeenCalled();
  });

  it("deletes it when only the audit log mentions it", async () => {
    await AuditLog.create({ actor: "admin", action: "upload", target: URL_ });
    await deleteUnusedAsset(URL_);
    expect(deleteFromGithub).toHaveBeenCalledWith(URL_);
  });
});

describe("replaced About photo", () => {
  const save = (gDriveProfilePic: string) => putAbout(request("/api/about", { method: "PUT", json: { gDriveProfilePic } }));

  it("is deleted, unless something else uses it", async () => {
    await About.create({ gDriveProfilePic: URL_ });
    await Hero.create({ gDriveProfilePic: URL_ });
    expect((await save("")).status).toBe(200);
    expect(deleteFromGithub).not.toHaveBeenCalled();

    await Hero.deleteMany({});
    await About.updateOne({}, { gDriveProfilePic: URL_ });
    await save("https://example.com/new.png");
    expect(deleteFromGithub).toHaveBeenCalledWith(URL_);
  });
});

describe("failed save after an upload", () => {
  const form = (path: string, method: string, fields: Record<string, string>, files: string[]) => {
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) body.set(key, value);
    for (const key of files) body.set(key, new File(["x"], "x.png", { type: "image/png" }));
    const req = request(path, { method });
    return Object.assign(req, { formData: async () => body });
  };

  it("removes the blog cover", async () => {
    const res = await createPost(form("/api/blog", "POST", { title: "T", slug: "s", content: "c", publishDate: "nonsense" }, ["image"]));
    expect(res.ok).toBe(false);
    expect(deleteFromGithub).toHaveBeenCalledWith(UPLOADED);
  });

  it("removes the project cover", async () => {
    const res = await createProject(form("/api/projects", "POST", { title: "T", slug: "s" }, ["image"]));
    expect(res.ok).toBe(false);
    expect(deleteFromGithub).toHaveBeenCalledWith(UPLOADED);
  });

  it("removes the photo when the résumé upload fails", async () => {
    vi.mocked(uploadToGithub).mockResolvedValueOnce(UPLOADED).mockResolvedValueOnce(null);
    const res = await putHero(form("/api/hero", "PUT", {}, ["image", "resume"]));
    expect(res.status).toBe(502);
    expect(deleteFromGithub).toHaveBeenCalledWith(UPLOADED);
  });
});

describe("MCP media links", () => {
  const hinted = "https://drive.google.com/file/d/abcdefghijklmnopqrstuvwxyz123456/view#gif";

  it("keeps #gif / #video hints", async () => {
    await tool("create_project").run({ title: "P", description: "d", gDriveImage: hinted });
    expect((await Project.findOne({ slug: "p" }))?.gDriveImage).toBe(hinted);
    await tool("create_post").run({ title: "T", content: "c", gDriveImage: hinted.replace("#gif", "#video") });
    expect((await Post.findOne({ slug: "t" }))?.gDriveImage).toBe(hinted.replace("#gif", "#video"));
  });

  it("a new Drive link replaces the uploaded photo and résumé", async () => {
    const resume = URL_.replace("me.png", "cv.pdf");
    await Hero.create({ profilePic: URL_, resumeUrl: resume });
    await tool("update_hero").run({ fields: { gDriveProfilePic: hinted, gDriveResume: hinted } });
    expect(await Hero.findOne().lean()).toMatchObject({
      profilePic: "",
      resumeUrl: "",
      gDriveProfilePic: hinted,
      gDriveResume: "https://drive.google.com/file/d/abcdefghijklmnopqrstuvwxyz123456/preview",
    });
    expect(deleteFromGithub).toHaveBeenCalledWith(URL_);
    expect(deleteFromGithub).toHaveBeenCalledWith(resume);
  });

  it("leaves uploads alone when other fields change", async () => {
    await Hero.create({ profilePic: URL_, gDriveProfilePic: hinted });
    await tool("update_hero").run({ fields: { title: "New", gDriveProfilePic: hinted } });
    expect((await Hero.findOne())?.profilePic).toBe(URL_);
    expect(deleteFromGithub).not.toHaveBeenCalled();
  });
});
