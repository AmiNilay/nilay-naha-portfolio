import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { createSessionToken } from "@/lib/adminAuth";
import { middleware } from "@/middleware";
import { processContent } from "@/lib/server/markdownProcessor";
import { deleteFromGithub } from "@/lib/server/githubUpload";
import { offTopicSubject } from "@/lib/server/chatScope";

beforeAll(() => {
  process.env.ADMIN_SECRET = "test-secret-at-least-16-chars";
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("contact writes", () => {
  const run = (method: string, headers: Record<string, string> = {}) =>
    middleware(new NextRequest("http://site.test/api/contact", { method, headers: { host: "site.test", ...headers } }));

  it.each(["PATCH", "DELETE"])("guards %s like other admin writes", async (method) => {
    const cookie = `admin_token=${await createSessionToken()}`;
    expect((await run(method)).status).toBe(401);
    expect((await run(method, { cookie, origin: "http://evil.test" })).status).toBe(403);
    expect((await run(method, { cookie, origin: "http://site.test" })).status).toBe(200);
  });
});

describe("content sanitiser", () => {
  it("drops template elements with everything inside", async () => {
    const html = await processContent('<p>ok</p><template shadowrootmode="open"><b>hidden</b></template>');
    expect(html).toContain("ok");
    expect(html).not.toContain("template");
    expect(html).not.toContain("hidden");
  });
});

describe("asset deletion", () => {
  const calls = async (url: string) => {
    vi.stubEnv("GITHUB_TOKEN", "test-token");
    vi.stubEnv("GITHUB_USERNAME", "AmiNilay");
    vi.stubEnv("GITHUB_REPO", "my-portfolio-assets");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    await deleteFromGithub(url);
    return fetchMock.mock.calls.length;
  };
  const raw = "https://raw.githubusercontent.com/";

  it.each([
    "AmiNilay/my-portfolio-assets/main/uploads/a.png",
    "AmiNilay/nilay-naha-portfolio/main/public/uploads/a.png",
  ])("looks up our upload %s", async (path) => expect(await calls(raw + path)).toBe(1));

  it.each([
    "AmiNilay/another-repo/main/uploads/a.png",
    "someone/my-portfolio-assets/main/uploads/a.png",
    "AmiNilay/my-portfolio-assets/main/README.md",
    "AmiNilay/nilay-naha-portfolio/main/uploads/../package.json",
  ])("never touches %s", async (path) => expect(await calls(raw + path)).toBe(0));
});

describe("chatbot scope", () => {
  it("answers a question about code samples but not a request for work", () => {
    expect(offTopicSubject("Do you have any code samples?")).toBeNull();
    expect(offTopicSubject("write me some code")).toBe("code");
  });
});
