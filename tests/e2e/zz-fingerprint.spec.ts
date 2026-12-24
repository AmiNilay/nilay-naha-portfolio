// TEMPORARY: prints a hash of the Home editor's HTML, to prove a refactor changes nothing.
import { createHash } from "node:crypto";
import { expect, test } from "./fixtures";

test("fingerprint of the home editor", async ({ page, admin }) => {
  const drive = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view";
  await admin.signIn(page);
  await page.route("**/drive.google.com/**", (r) => r.abort());
  await page.route("**/*.googleusercontent.com/**", (r) => r.abort());
  const print = async (name: string) => {
    await page.waitForTimeout(1500);
    const html = await page.locator("div.space-y-8.pb-20").evaluate((root) => {
      const copy = root.cloneNode(true) as HTMLElement;
      // The "last updated" line changes with every commit.
      for (const p of Array.from(copy.querySelectorAll("p"))) if (p.textContent?.includes("is automatic")) p.remove();
      return copy.outerHTML.replace(/blob:[^"')\s]+/g, "blob:x");
    });
    console.log(`::notice title=fingerprint-${name}::${createHash("sha256").update(html).digest("hex").slice(0, 16)} ${html.length}`);
  };
  await page.goto("/admin/home");
  await expect(page.getByRole("heading", { name: "Hero & Home Studio" })).toBeVisible();
  await print("empty");
  await admin.form("/api/hero", "PUT", { gDriveProfilePic: drive, gDriveResume: drive, techStack: "Python, Docker", socialEmail: "a@b.co" });
  await page.reload();
  await expect(page.getByTitle("Remove Resume")).toBeVisible();
  await print("filled");
  await page.locator("input[type=file][accept*='image']").setInputFiles({
    name: "p.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"),
  });
  await expect(page.getByRole("heading", { name: "Crop Profile Photo" })).toBeVisible();
  await print("cropper");
});
