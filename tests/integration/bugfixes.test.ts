import { describe, expect, it } from "vitest";
import { GET as insights } from "@/app/api/admin/chat-insights/route";
import { DELETE as deleteBlog, PUT as putBlog } from "@/app/api/blog/route";
import { PUT as putPost } from "@/app/api/blog/[id]/route";
import { PUT as putRule } from "@/app/api/chatbot/route";
import { POST as contact } from "@/app/api/contact/route";
import { POST as match } from "@/app/api/match/route";
import { POST as publicMcp } from "@/app/api/mcp/public/route";
import { DELETE as deleteProject, GET as getProjects, PUT as putProject } from "@/app/api/projects/route";
import { PUT as putTestimonial } from "@/app/api/testimonials/route";
import { MCP_TOOLS } from "@/lib/server/mcpTools";
import About from "@/models/About";
import ChatLog from "@/models/ChatLog";
import Chatbot from "@/models/Chatbot";
import Contact from "@/models/Contact";
import Post from "@/models/Post";
import Project from "@/models/Project";
import Testimonial from "@/models/Testimonial";
import { adminCookie, request } from "./helpers";

const tool = (name: string) => MCP_TOOLS.find((t) => t.name === name)!;
const publicSlugs = async () => (await (await getProjects(request("/api/projects"))).json()).projects.map((p: any) => p.slug);

describe("bug 1: drafts from AI agents", () => {
  it("stay private whatever the capitals", async () => {
    await tool("create_project").run({ title: "Hidden", description: "d", status: "draft" });
    await Project.create({ title: "Old", slug: "old", description: "d", status: "DRAFT" }); // already stored
    expect(await publicSlugs()).toEqual([]);
    expect((await Project.findOne({ slug: "hidden" }))?.status).toBe("Draft");

    await tool("update_project").run({ id: "hidden", status: "published" });
    expect(await publicSlugs()).toEqual(["hidden"]);
  });
});

describe("bug 3: emptied required fields", () => {
  it.each(["title", "slug", "content"])("rejects a blank blog %s", async (field) => {
    const { _id } = await Post.create({ title: "T", slug: "s", content: "c" });
    const res = await putBlog(request("/api/blog", { method: "PUT", form: { id: String(_id), [field]: " " } }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain(field);

    const single = await putPost(request(`/api/blog/${_id}`, { method: "PUT", form: { [field]: "" } }), { params: { id: String(_id) } });
    expect(single.status).toBe(400);
  });

  it("rejects a blank project description", async () => {
    await Project.create({ title: "P", slug: "p", description: "old" });
    const res = await putProject(request("/api/projects", { method: "PUT", form: { id: "p", description: "" } }));
    expect(res.status).toBe(400);
  });
});

describe("bug 7: long contact messages", () => {
  it("are refused, not cut off", async () => {
    const res = await contact(request("/api/contact", { method: "POST", json: { name: "S", email: "s@example.com", message: "x".repeat(5001) } }));
    expect(res.status).toBe(400);
    expect(await Contact.countDocuments()).toBe(0);
  });
});

describe("bug 9: edits that blank required values", () => {
  it("keeps the chatbot answer", async () => {
    const rule = await Chatbot.create({ keywords: ["a"], answer: "A" });
    const res = await putRule(request("/api/chatbot", { method: "PUT", json: { id: String(rule._id), keywords: "a", answer: " " } }));
    expect(res.status).toBe(400);
    expect((await Chatbot.findById(rule._id))?.answer).toBe("A");
  });

  it("keeps the testimonial name and quote", async () => {
    const t = await Testimonial.create({ name: "N", quote: "Q" });
    const res = await putTestimonial(request("/api/testimonials", { method: "PUT", json: { id: String(t._id), name: "", quote: "" } }));
    expect(res.status).toBe(400);
    expect(await Testimonial.findById(t._id)).toMatchObject({ name: "N", quote: "Q" });
  });
});

describe("bugs 12 and 20: chat insights", () => {
  it("counts declined questions apart, and the total matches the chart", async () => {
    await ChatLog.create([
      { question: "weather", offTopic: true },
      { question: "skills" },
      { question: "too old", createdAt: new Date(Date.now() - 7 * 864e5 + 60000) },
    ]);
    const data = await (await insights(request("/api/admin/chat-insights?days=7", { cookie: await adminCookie() }))).json();
    expect(data.offTopicCount).toBe(1);
    expect(data.series.reduce((sum: number, d: any) => sum + d.count, 0)).toBe(data.total);
  });
});

describe("bugs 14 and 21: AI-agent tools", () => {
  it("gives new posts a read time and keeps non-Latin titles", async () => {
    const post: any = await tool("create_post").run({ title: "বাংলা লেখা", content: "word ".repeat(2000) });
    expect(post.readTime).toBe("10");
    expect(post.slug).toBe("বাংলা-লেখা");
  });

  it("includes a percentage grade", async () => {
    await About.create({ education: [{ degree: "D", institution: "I", percentage: "80%" }] });
    const res = await publicMcp(
      request("/api/mcp/public", { method: "POST", json: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_profile" } } })
    );
    expect(JSON.parse((await res.json()).result.content[0].text).education[0].grade).toBe("80%");
  });
});

describe("bug 22: wrong requests", () => {
  it("says so when there is nothing to delete", async () => {
    expect((await deleteProject(request("/api/projects?id=nope", { method: "DELETE" }))).status).toBe(404);
    expect((await deleteBlog(request("/api/blog?id=abc", { method: "DELETE" }))).status).toBe(404);
  });

  it("answers 400, not a server error, to an empty match request", async () => {
    expect((await match(request("/api/match", { method: "POST", json: null }))).status).toBe(400);
  });
});
