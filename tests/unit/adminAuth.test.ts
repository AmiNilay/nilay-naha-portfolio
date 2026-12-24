import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_TTL_S, clientIp, createSessionToken, isAdminRequest, safeEqual, verifySessionToken } from "@/lib/adminAuth";

beforeEach(() => vi.stubEnv("ADMIN_SECRET", "test-secret-at-least-16-chars"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("session tokens", () => {
  it("verifies a token it created", async () => {
    expect(await verifySessionToken(await createSessionToken())).toBe(true);
  });

  it("rejects tampering, junk and nothing", async () => {
    const [payload, sig] = (await createSessionToken())!.split(".");
    for (const token of [`${payload}x.${sig}`, `${payload}.${sig.slice(0, -4)}AAAA`, "junk", "", null]) {
      expect(await verifySessionToken(token)).toBe(false);
    }
  });

  it("expires", async () => {
    vi.useFakeTimers();
    const token = await createSessionToken();
    vi.advanceTimersByTime((SESSION_TTL_S + 1) * 1000);
    expect(await verifySessionToken(token)).toBe(false);
  });

  it("fails closed without a strong secret", async () => {
    const token = await createSessionToken();
    vi.stubEnv("ADMIN_SECRET", "short");
    expect(await createSessionToken()).toBeNull();
    expect(await verifySessionToken(token)).toBe(false);
  });

  it("reads the session from the cookie header", async () => {
    const cookie = `theme=dark; admin_token=${await createSessionToken()}`;
    expect(await isAdminRequest(new Request("http://x", { headers: { cookie } }))).toBe(true);
    expect(await isAdminRequest(new Request("http://x"))).toBe(false);
  });
});

describe("helpers", () => {
  it("compares strings exactly", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });

  it("takes the first forwarded address", () => {
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" } }))).toBe("1.2.3.4");
    expect(clientIp(new Request("http://x"))).toBe("unknown");
  });
});
