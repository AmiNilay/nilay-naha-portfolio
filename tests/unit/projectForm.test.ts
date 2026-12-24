import { describe, expect, it } from "vitest";
import { EMPTY_CASE_STUDY } from "@/app/(admin)/admin/projects/CaseStudyEditor";
import { buildProjectData, initialProjectForm } from "@/app/(admin)/admin/projects/[id]/_components/form";

const form = { ...initialProjectForm, title: "T", slug: "t", publishDate: "2026-01-15T10:30", featured: true };

describe("buildProjectData", () => {
  it("sends every field, the tags and the case study", () => {
    const data = buildProjectData(form, ["A", "B"], EMPTY_CASE_STUDY, null);
    expect(data.get("title")).toBe("T");
    expect(data.get("featured")).toBe("true");
    expect(data.get("tags")).toBe("A,B");
    expect(data.get("publishDate")).toBe(new Date("2026-01-15T10:30").toISOString());
    expect(data.get("metrics")).toBe("[]");
    expect(data.has("id")).toBe(false);
  });

  it("sends the id only when updating", () => {
    expect(buildProjectData(form, [], EMPTY_CASE_STUDY, null, "abc").get("id")).toBe("abc");
  });

  it("sends the new image file, else the saved link, else empty to remove it", () => {
    const file = new File(["x"], "a.png", { type: "image/png" });
    expect((buildProjectData(form, [], EMPTY_CASE_STUDY, file).get("image") as File).name).toBe("a.png");
    const saved = { ...form, image: "https://example.com/a.png" };
    expect(buildProjectData(saved, [], EMPTY_CASE_STUDY, null).getAll("image")).toEqual(["https://example.com/a.png"]);
    expect(buildProjectData(form, [], EMPTY_CASE_STUDY, null).getAll("image")).toEqual([""]);
  });
});
