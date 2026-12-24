import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const routes = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? routes(join(dir, e.name)) : e.name === "route.ts" ? [join(dir, e.name)] : []
  );

describe("API routes", () => {
  // A GET that takes no request is built as a static page, which then answers writes with 405.
  it("routes that also accept writes are marked dynamic", () => {
    const broken = routes("src/app/api").filter((file) => {
      const code = readFileSync(file, "utf8");
      return (
        /export async function GET\(\s*\)/.test(code) &&
        /export async function (POST|PUT|PATCH|DELETE)\b/.test(code) &&
        !/export const dynamic = "force-dynamic"/.test(code)
      );
    });
    expect(broken).toEqual([]);
  });
});
