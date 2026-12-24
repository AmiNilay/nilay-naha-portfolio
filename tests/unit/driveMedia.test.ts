import { describe, expect, it } from "vitest";
import { canonicalIframe, driveImageUrl, drivePreviewUrl, extractDriveId, iframeSrcFromHtml, mediaKindFromUrl, projectImageUrl } from "@/lib/driveMedia";

const ID = "1AbCdEfGhIjKlMnOpQrStUvWx";
const share = `https://drive.google.com/file/d/${ID}/view?usp=sharing`;

describe("Drive links", () => {
  it("finds the file id only in Drive URLs", () => {
    expect(extractDriveId(share)).toBe(ID);
    expect(extractDriveId(`https://drive.google.com/open?id=${ID}`)).toBe(ID);
    expect(extractDriveId(`https://example.com/${ID}.png`)).toBeNull();
  });

  it("builds image and preview URLs, leaving other links alone", () => {
    expect(driveImageUrl(share, 800)).toBe(`https://lh3.googleusercontent.com/d/${ID}=w800`);
    expect(drivePreviewUrl(share)).toBe(`https://drive.google.com/file/d/${ID}/preview`);
    expect(driveImageUrl("https://example.com/a.png")).toBe("https://example.com/a.png");
  });

  it("prefers an uploaded project image", () => {
    expect(projectImageUrl("https://x/up.png", share)).toBe("https://x/up.png");
    expect(projectImageUrl("", share)).toContain("=w1600");
    expect(projectImageUrl()).toBe("");
  });

  it.each([
    [`${share}#video`, "video"],
    [`${share}#gif`, "gif"],
    [share, "image"],
    ["https://youtu.be/abcdefghijk", "youtube"],
    ["", "unknown"],
  ])("reads %s as %s", (url, kind) => expect(mediaKindFromUrl(url)).toBe(kind));

  it("keeps only allow-listed iframe sources", () => {
    expect(iframeSrcFromHtml('<iframe src="https://evil.example/x"></iframe>')).toBe("");
    expect(canonicalIframe(`<iframe onload="x()" src="${share}"></iframe>`)).toBe(
      `<iframe src="https://drive.google.com/file/d/${ID}/preview"></iframe>`
    );
  });
});
