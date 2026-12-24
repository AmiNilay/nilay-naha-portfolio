import { beforeAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { createSessionToken } from "@/lib/adminAuth";
import { middleware } from "@/middleware";

let cookie = "";
beforeAll(async () => {
  process.env.ADMIN_SECRET = "test-secret-at-least-16-chars";
  cookie = `admin_token=${await createSessionToken()}`;
});

const run = (path: string, method = "GET", headers: Record<string, string> = {}) =>
  middleware(new NextRequest(`http://site.test${path}`, { method, headers: { host: "site.test", ...headers } }));

describe("middleware", () => {
  it("sends visitors from admin pages to login", async () => {
    const res = await run("/admin/blog");
    expect(res.headers.get("location")).toBe("http://site.test/admin/login");
    expect((await run("/admin/login")).status).toBe(200);
    expect((await run("/admin/blog", "GET", { cookie })).headers.get("location")).toBeNull();
  });

  it.each(["/api/admin/audit", "/api/blog?all=1"])("guards the admin read %s", async (path) => {
    expect((await run(path)).status).toBe(401);
    expect((await run(path, "GET", { cookie })).status).toBe(200);
  });

  it("allows public reads and listed public writes", async () => {
    expect((await run("/api/projects")).status).toBe(200);
    for (const path of ["/api/contact", "/api/chat", "/api/views", "/api/push/subscribe", "/api/match"]) {
      expect((await run(path, "POST")).status).toBe(200);
    }
  });

  it("requires an admin session from this site for other writes", async () => {
    expect((await run("/api/projects", "POST")).status).toBe(401);
    expect((await run("/api/projects", "POST", { cookie })).status).toBe(403);
    expect((await run("/api/projects", "POST", { cookie, origin: "http://evil.test" })).status).toBe(403);
    expect((await run("/api/projects", "POST", { cookie, origin: "http://site.test" })).status).toBe(200);
  });

  it("refuses an oversized admin upload", async () => {
    const headers = { cookie, origin: "http://site.test", "content-length": String(26 * 1024 * 1024) };
    expect((await run("/api/upload", "POST", headers)).status).toBe(413);
  });
});
