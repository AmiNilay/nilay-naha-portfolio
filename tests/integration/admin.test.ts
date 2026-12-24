import { describe, expect, it } from "vitest";
import { POST, PUT } from "@/app/api/blog/route";
import { POST as broadcast } from "@/app/api/push/broadcast/route";
import Post from "@/models/Post";
import { adminCookie, request } from "./helpers";

describe("admin screen fixes", () => {
  it("removes a post's cover when the editor asks", async () => {
    const cookie = await adminCookie();
    const form = { title: "Title", slug: "covered", content: "Body" };
    const { post } = await (await POST(request("/api/blog", { method: "POST", cookie, form }))).json();
    await Post.updateOne({ _id: post._id }, { coverImage: "https://example.com/cover.png" });

    const res = await PUT(request("/api/blog", { method: "PUT", cookie, form: { ...form, id: post._id, removeCover: "true" } }));

    expect(res.status).toBe(200);
    expect((await Post.findById(post._id))!.coverImage).toBe("");
  });

  it("rejects a push link to another site instead of replacing it", async () => {
    const res = await broadcast(
      request("/api/push/broadcast", { method: "POST", cookie: await adminCookie(), json: { title: "Hi", body: "There", url: "https://evil.example" } })
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/url|link|site/i);
  });
});
