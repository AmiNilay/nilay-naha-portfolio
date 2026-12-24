// TEMPORARY: prints a hash of the Project editor's HTML, to prove a refactor changes nothing.
import { createHash } from "node:crypto";
import { expect, test } from "./fixtures";

test("fingerprint of the project editor", async ({ page, admin }) => {
  const drive = "https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQrStUvWx&sz=w1000";
  await admin.signIn(page);
  await page.route("**/drive.google.com/**", (r) => r.abort());
  await page.route("**/*.googleusercontent.com/**", (r) => r.abort());
  const print = async (name: string) => {
    await page.waitForTimeout(2000);
    const html = await page.locator("div.space-y-8.pb-32").evaluate((root) => {
      const copy = root.cloneNode(true) as HTMLElement;
      for (const toast of Array.from(copy.querySelectorAll("[role=alert]"))) toast.remove();
      return copy.outerHTML
        .replace(/\s+/g, " ") // re-indented multi-line classNames differ only in spacing
        .replace(/blob:[^"')\s]+/g, "blob:x")
        .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/g, "date")
        .replace(/\b[0-9a-f]{24}\b/g, "id");
    });
    console.log(`::notice title=fingerprint-${name}::${createHash("sha256").update(html).digest("hex").slice(0, 16)} ${html.length}`);
  };
  await admin.db.collection("posts").insertOne({ title: "An article", slug: "an-article", content: "x", published: true });
  await page.goto("/admin/projects/new");
  await expect(page.getByRole("button", { name: "Save Project" })).toBeVisible();
  await print("new");

  await admin.form("/api/projects", "POST", {
    title: "Filled", slug: "filled", description: "<p>Body</p>", tags: "Python,Docker", role: "Builder",
    liveLink: "https://example.com", featured: "true", gDriveImage: drive, problem: "P",
    metrics: JSON.stringify([{ label: "a", value: "b" }]),
  });
  const { _id } = (await admin.db.collection("projects").findOne({}))!;
  await page.goto(`/admin/projects/${_id}`);
  await expect(page.getByRole("heading", { name: "Filled" })).toBeVisible();
  await print("filled");
  await page.getByRole("button", { name: "QuickLook Preview" }).click();
  await print("quicklook");
  await page.getByTitle("Close", { exact: true }).click();
  await page.locator("#image-upload").setInputFiles({
    name: "p.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"),
  });
  await page.getByRole("button", { name: "Rendered View" }).click();
  await print("uploaded-rendered");
  await page.getByTitle("Crop or Reframe image").click();
  await print("cropper");
});
