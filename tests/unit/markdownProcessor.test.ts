import { describe, expect, it } from "vitest";
import { processContent, sanitizeHeroHtml } from "@/lib/server/markdownProcessor";

describe("processContent", () => {
  it("gives headings ids and renders maths", async () => {
    const html = await processContent("## My Heading\n\n$x^2$");
    expect(html).toContain('id="my-heading"');
    expect(html).toContain("katex");
  });

  it.each([
    ["<script>alert(1)</script>", "<script"],
    ['<img src="x" onerror="alert(1)">', "onerror"],
    ["<a href=\"javascript:alert(1)\">go</a>", "javascript:"],
    ["<form><input></form>", "<input"],
    ['<iframe src="https://evil.example"></iframe>', "evil.example"],
  ])("removes what is unsafe in %s", async (input, banned) => {
    expect(await processContent(input)).not.toContain(banned);
  });

  it("scopes style blocks to the article", async () => {
    expect(await processContent("<style>body { color: red }</style>")).toContain(".rich-content{");
  });

  it("turns a YouTube line into a privacy embed, except inside code", async () => {
    const url = "https://youtu.be/abcdefghijk";
    expect(await processContent(url)).toContain("youtube-nocookie.com/embed/abcdefghijk");
    expect(await processContent("```\n" + url + "\n```")).not.toContain("<iframe");
  });

  it("returns nothing for empty input", async () => {
    expect(await processContent("  ")).toBe("");
  });

  it("sanitises hero HTML", () => {
    const hero = sanitizeHeroHtml({ subtitle: '<b onclick="x()">Hi</b><script>x</script>', title: "T" });
    expect(hero).toEqual({ subtitle: "<b>Hi</b>", title: "T" });
  });
});
