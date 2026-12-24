import { describe, expect, it } from "vitest";
import { displayUrl, plainText, toLocalInput } from "@/lib/content";

describe("plainText", () => {
  it("removes Markdown and HTML", () => {
    const text = plainText("## Title\n\n**Bold** and [a link](https://x.dev) <em>here</em>");
    expect(text).toBe("Title Bold and a link here");
  });

  it("handles a missing value", () => expect(plainText(undefined)).toBe(""));
});

describe("toLocalInput", () => {
  it("shows the date in local time, as a datetime-local input expects", () => {
    expect(toLocalInput(new Date(2026, 0, 2, 3, 4).toISOString())).toBe("2026-01-02T03:04");
  });
});

describe("displayUrl", () => {
  it("drops the protocol, www and the trailing slash", () => {
    expect(displayUrl("https://www.linkedin.com/in/someone/")).toBe("linkedin.com/in/someone");
  });
});

describe("plainText with media lines", () => {
  it("drops the whole line, caption included", () => {
    expect(plainText("Intro\n\n::image[A caption](https://x.dev/a.png)")).toBe("Intro");
  });
});
