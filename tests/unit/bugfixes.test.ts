import { describe, expect, it, vi } from "vitest";
import { replyLanguage } from "@/components/chatbot/language";
import { readMinutes } from "@/lib/content";
import { describeEvent } from "@/lib/server/githubActivity";
import { sanitizeHeroHtml } from "@/lib/server/markdownProcessor";
import { isPublicProject } from "@/lib/server/visibility";

describe("drafts (bug 1)", () => {
  it.each(["Draft", "draft", " DRAFT "])("hides status %j", (status) => expect(isPublicProject({ status })).toBe(false));
});

describe("hero text (bug 2)", () => {
  const clean = (subtitle: string) => sanitizeHeroHtml({ subtitle }).subtitle;

  it.each(["AI & ML", "loads in <1s", "R&D, Q&A"])("keeps %j as typed", (text) => expect(clean(text)).toBe(text));

  it("still keeps escaped markup escaped", () => {
    expect(clean("&lt;script&gt;alert(1)&lt;/script&gt;")).not.toContain("<script");
    expect(clean("&amp;lt;b&amp;gt;")).not.toContain("<b>");
  });
});

describe("read time (bug 14)", () => {
  it("counts visible words only", () => {
    expect(readMinutes('<p style="color: red; margin: 0">one two</p> '.repeat(100))).toBe(1);
    expect(readMinutes("word ".repeat(401))).toBe(3);
    expect(readMinutes("")).toBe(1);
  });
});

describe("GitHub activity (bug 15)", () => {
  const push = (payload: object) => describeEvent({ type: "PushEvent", repo: { name: "a/b" }, payload })!.text;

  it("names the branch when GitHub omits the commits", () => {
    expect(push({ ref: "refs/heads/main" })).toBe("Pushed to main in a/b");
  });

  it("counts commits and quotes the last one when present", () => {
    expect(push({ size: 2, commits: [{ message: "first" }, { message: "second\nbody" }] })).toBe("Pushed 2 commits to a/b — “second”");
  });
});

describe("chat language (bug 16)", () => {
  it("lets a Marathi choice override the Hindi guess", () => {
    expect(replyLanguage("hi", "mr")).toBe("mr");
    expect(replyLanguage("hi", "en")).toBe("hi");
    expect(replyLanguage("bn", "mr")).toBe("bn");
    expect(replyLanguage(null, "ta")).toBe("ta");
  });
});
