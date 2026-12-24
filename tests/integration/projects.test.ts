import { describe, expect, it } from "vitest";
import { DELETE, GET, POST, PUT } from "@/app/api/projects/route";
import Project from "@/models/Project";
import { adminCookie, request } from "./helpers";

const create = (form: Record<string, string>) =>
  POST(request("/api/projects", { method: "POST", form: { title: "App", slug: "app", description: "An app", ...form } }));
const list = async (query = "", cookie?: string) =>
  (await (await GET(request(`/api/projects${query}`, { cookie }))).json()).projects;

describe("/api/projects", () => {
  it("stores tags, metrics and a Drive thumbnail", async () => {
    const res = await create({
      tags: "React, Node",
      gDriveImage: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view",
      metrics: JSON.stringify([{ label: "Users", value: "10" }, {}]),
    });
    expect(res.status).toBe(201);
    const { project } = await res.json();
    expect(project.tags).toEqual(["React", "Node"]);
    expect(project.metrics).toHaveLength(1);
    expect(project.gDriveImage).toBe("https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQrStUvWx&sz=w1000");
  });

  it("hides drafts from visitors", async () => {
    await create({ slug: "live" });
    await create({ slug: "wip", status: "Draft" });
    expect((await list()).map((p: any) => p.slug)).toEqual(["live"]);
    expect(await list("?all=1", await adminCookie())).toHaveLength(2);
    expect((await GET(request("/api/projects?slug=wip"))).status).toBe(404);
  });

  it("reports a missing required field without leaking internals", async () => {
    const res = await create({ description: "" });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("description");
  });

  it("updates, clears an optional link and deletes", async () => {
    await create({ githubLink: "https://github.com/x/y" });
    await PUT(request("/api/projects", { method: "PUT", form: { id: "app", title: "Renamed", githubLink: "" } }));
    expect(await Project.findOne()).toMatchObject({ title: "Renamed", description: "An app", githubLink: "" });

    await DELETE(request("/api/projects?id=app", { method: "DELETE" }));
    expect(await Project.countDocuments()).toBe(0);
  });
});
