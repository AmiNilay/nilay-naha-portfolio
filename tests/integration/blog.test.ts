import { describe, expect, it } from "vitest";
import { DELETE, GET, POST, PUT } from "@/app/api/blog/route";
import * as single from "@/app/api/blog/[id]/route";
import { POST as view } from "@/app/api/views/route";
import { deleteFromGithub } from "@/lib/server/githubUpload";
import Post from "@/models/Post";
import { adminCookie, newIp, request } from "./helpers";

const create = (form: Record<string, string>) =>
  POST(request("/api/blog", { method: "POST", form: { title: "Title", slug: "a-post", content: "Body text", ...form } }));
const list = async (query = "", cookie?: string) => (await (await GET(request(`/api/blog${query}`, { cookie }))).json()).posts;

describe("/api/blog", () => {
  it("creates a draft unless publishing is asked for", async () => {
    const res = await create({ tags: "node, api" });
    expect(res.status).toBe(201);
    const { post } = await res.json();
    expect(post).toMatchObject({ published: false, tags: ["node", "api"] });
  });

  it("requires title, slug and content", async () => {
    expect((await create({ content: "" })).status).toBe(400);
  });

  it("refuses a duplicate slug", async () => {
    await create({});
    const res = await create({});
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/slug already exists/i);
  });

  it("hides drafts from visitors and shows them to the admin", async () => {
    await create({ slug: "draft" });
    await create({ slug: "live", published: "true" });

    expect((await list()).map((p: any) => p.slug)).toEqual(["live"]);
    expect((await list())[0].content).toBeUndefined(); // list cards only
    expect(await list("?all=1")).toHaveLength(1); // the flag alone is not enough
    expect(await list("?all=1", await adminCookie())).toHaveLength(2);
    expect((await GET(request("/api/blog?slug=draft"))).status).toBe(404);
  });

  it("returns sanitised HTML when asked to render", async () => {
    await create({ published: "true", content: "# Hi\n\n<script>alert(1)</script>" });
    const { html } = await (await GET(request("/api/blog?slug=a-post&render=1"))).json();
    expect(html).toContain('id="hi"');
    expect(html).not.toContain("<script");
  });

  it("updates only the fields sent, then deletes", async () => {
    const { post } = await (await create({ published: "true" })).json();
    await PUT(request("/api/blog", { method: "PUT", form: { id: post._id, title: "New title" } }));
    expect(await Post.findById(post._id)).toMatchObject({ title: "New title", content: "Body text", published: true });

    await DELETE(request(`/api/blog?id=${post._id}`, { method: "DELETE" }));
    expect(await Post.countDocuments()).toBe(0);
  });
});

describe("/api/blog/[id]", () => {
  const params = (id: string) => ({ params: { id } });

  it("answers 404 for a malformed id", async () => {
    expect((await single.GET(request("/api/blog/xyz"), params("xyz"))).status).toBe(404);
  });

  it("keeps the cover and content on a partial update", async () => {
    const { _id } = await Post.create({ title: "T", slug: "s", content: "Keep me", coverImage: "https://example.com/c.png" });
    const res = await single.PUT(request(`/api/blog/${_id}`, { method: "PUT", form: { title: "New" } }), params(String(_id)));
    expect(res.status).toBe(200);
    expect(await Post.findById(_id)).toMatchObject({ title: "New", content: "Keep me", coverImage: "https://example.com/c.png" });
  });

  it("removes an uploaded cover along with the post", async () => {
    const coverImage = "https://raw.githubusercontent.com/test/assets/main/c.png";
    const { _id } = await Post.create({ title: "T", slug: "s", content: "c", coverImage });
    await single.DELETE(request(`/api/blog/${_id}`, { method: "DELETE" }), params(String(_id)));
    expect(deleteFromGithub).toHaveBeenCalledWith(coverImage);
  });
});

describe("POST /api/views", () => {
  const hit = async (slug: unknown, ip: string) => (await view(request("/api/views", { method: "POST", ip, json: { slug } }))).json();

  it("counts one view per visitor, and never for drafts", async () => {
    await Post.create({ title: "Live", slug: "live", content: "c", published: true });
    await Post.create({ title: "Draft", slug: "hidden", content: "c" });
    const ip = newIp();

    expect((await hit("live", ip)).views).toBe(1);
    await hit("live", ip);
    await hit("hidden", ip);
    expect((await Post.findOne({ slug: "live" }))?.views).toBe(1);
    expect((await Post.findOne({ slug: "hidden" }))?.views).toBe(0);
  });

  it("rejects an operator in place of a slug", async () => {
    expect((await hit({ $ne: null }, newIp())).error).toBeDefined();
  });
});
