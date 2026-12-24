import { describe, expect, it, vi } from "vitest";
import { isObjectId, pickFields, sanitizeMongo, writeErrorResponse } from "@/lib/server/audit";
import { isPublicPost, isPublicProject } from "@/lib/server/visibility";
import { cn, safeUrl } from "@/lib/utils";

vi.mock("@/lib/server/connectToDB", () => ({ connectToDB: vi.fn() }));

describe("Mongo input", () => {
  it("strips operators and dotted keys at any depth", () => {
    expect(sanitizeMongo({ a: 1, $where: "x", "b.c": 2, d: [{ $gt: 1, e: 3 }] })).toEqual({ a: 1, d: [{ e: 3 }] });
  });

  it("keeps only allowed fields", () => {
    expect(pickFields({ title: "t", role: "admin" }, ["title"])).toEqual({ title: "t" });
    expect(pickFields("text", ["title"])).toEqual({});
  });

  it("recognises object ids", () => {
    expect(isObjectId("a".repeat(24))).toBe(true);
    expect(isObjectId("abc")).toBe(false);
    expect(isObjectId({ $ne: null })).toBe(false);
  });

  it("hides database details from the client", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = writeErrorResponse(new Error("connection string leaked"), "Failed to save");
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to save" });
  });
});

describe("draft rules", () => {
  it("shows only published posts and non-draft projects", () => {
    expect(isPublicPost({ published: true })).toBe(true);
    expect(isPublicPost({})).toBe(false);
    expect(isPublicProject({})).toBe(true);
    expect(isPublicProject({ status: "Draft" })).toBe(false);
  });
});

describe("safeUrl", () => {
  it.each([
    ["https://a.com/x", "https://a.com/x"],
    ["mailto:a@b.com", "mailto:a@b.com"],
    ["/about", "/about"],
    ["linkedin.com/in/x", "https://linkedin.com/in/x"],
    ["javascript:alert(1)", ""],
    ["java\tscript:alert(1)", ""],
    ["data:text/html,x", ""],
    ["//evil.com", ""],
    [undefined, ""],
  ])("%j becomes %j", (input, output) => expect(safeUrl(input)).toBe(output));

  it("merges conflicting classes", () => expect(cn("p-2", false, "p-4")).toBe("p-4"));
});
