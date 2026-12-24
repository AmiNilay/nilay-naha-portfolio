import { describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/login/route";
import { verifySessionToken } from "@/lib/adminAuth";
import AuditLog from "@/models/AuditLog";
import { newIp, request } from "./helpers";

const setCookie = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ cookies: () => ({ set: setCookie }) }));

const login = (password: string, ip = newIp()) =>
  POST(request("/api/auth/login", { method: "POST", ip, json: { email: "Admin@Example.com", password } }));

describe("POST /api/auth/login", () => {
  it("sets a signed, http-only session cookie for correct credentials", async () => {
    const res = await login("correct-horse-battery");
    expect(res.status).toBe(200);
    const cookie = setCookie.mock.calls[0][0];
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: "strict", path: "/" });
    expect(await verifySessionToken(cookie.value)).toBe(true);
    expect(await AuditLog.countDocuments({ action: "login.success" })).toBe(1);
  });

  it("rejects a wrong password and records it", async () => {
    setCookie.mockClear();
    const res = await login("nope");
    expect(res.status).toBe(401);
    expect(setCookie).not.toHaveBeenCalled();
    expect(await AuditLog.countDocuments({ action: "login.failed" })).toBe(1);
  });

  it("throttles the sixth attempt from one address", async () => {
    const ip = newIp();
    for (let i = 0; i < 5; i++) expect((await login("nope", ip)).status).toBe(401);
    const res = await login("correct-horse-battery", ip);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBeTruthy();
  });
});
