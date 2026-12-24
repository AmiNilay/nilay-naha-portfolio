import { expect, test } from "./fixtures";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const DRIVE = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view";

// Long enough to scroll, two headings for the table of contents, and one code block.
const FILLER = Array.from({ length: 30 }, (_, i) => `Paragraph ${i + 1} of the write-up.`).join("\n\n");
const BODY = `## Design\n\n${FILLER}\n\n## Outcome\n\n\`\`\`js\nconst answer = 42;\n\`\`\``;

test("project page: header, article, sidebar, top bar and neighbours", async ({ page, admin }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.route(/(drive\.google|googleusercontent)\.com/, (r) => r.fulfill({ contentType: "image/png", body: PNG }));
  const post = await admin.db.collection("posts").insertOne({ title: "How it was built", slug: "how-built", content: "x", excerpt: "The long story", published: true });
  await admin.form("/api/projects", "POST", {
    title: "Older Engine", slug: "older-engine", description: "Old body", status: "Published", publishDate: "2025-01-10",
  });
  await admin.form("/api/projects", "POST", {
    title: "Newer Engine", slug: "newer-engine", description: BODY, status: "Published", publishDate: "2026-01-10",
    role: "Builder", featured: "true", tags: "Zig,Elm", gDriveImage: DRIVE, relatedBlog: String(post.insertedId),
    githubLink: "https://github.com/example/repo", liveLink: "https://example.com", appLink: "https://example.com/app",
  });

  await page.goto("/projects/newer-engine");

  const header = page.locator("header").filter({ has: page.getByRole("heading", { level: 1 }) });
  await expect(header.getByRole("heading", { level: 1, name: "Newer Engine", exact: true })).toBeVisible();
  await expect(header.getByText("Featured", { exact: true })).toBeVisible();
  await expect(header.getByText("January 10, 2026", { exact: true })).toBeVisible();
  await expect(header.getByRole("link", { name: "Site", exact: true })).toHaveAttribute("href", "https://example.com");
  await expect(header.getByRole("link", { name: "Repo", exact: true })).toHaveAttribute("href", "https://github.com/example/repo");
  await expect(header.getByRole("img", { name: "Newer Engine", exact: true })).toHaveCount(1);
  await expect(header.getByText("https://example.com", { exact: true })).toBeVisible();

  const article = page.locator(".project-content");
  await expect(article.getByRole("heading", { name: "Design", exact: true })).toBeVisible();
  await expect(article.locator("pre").getByRole("button", { name: "Copy", exact: true })).toBeVisible();

  const sidebar = page.locator("aside").filter({ hasText: "Live Deliverables" });
  await expect(sidebar.getByRole("link", { name: "Production Site", exact: true })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "Source Repository", exact: true })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "Download Application", exact: true })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "Read Deep Dive Article", exact: true })).toHaveAttribute("href", "/blog/how-built");
  await expect(sidebar.getByText("Zig", { exact: true })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "Outcome", exact: true })).toBeVisible(); // table of contents

  await header.getByTitle("Copy Case Study URL").click();
  await expect(page.getByRole("alert").filter({ hasText: "Case study link copied to clipboard!" })).toBeVisible();

  // The floating bar appears on scroll; its focus button hides the sidebar until Esc.
  const focus = page.getByTitle("Focus Reading Mode", { exact: true });
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.evaluate(() => window.scrollTo(0, 800));
    await expect(focus).toBeVisible({ timeout: 2000 });
  }).toPass();
  await focus.click();
  await expect(page.locator("aside").filter({ hasText: "Live Deliverables" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(sidebar).toBeVisible();

  await page.getByRole("link", { name: /Next Case Study/ }).click();
  await expect(page).toHaveURL(/\/projects\/older-engine$/);
  await expect(page.getByRole("heading", { level: 1, name: "Older Engine", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Previous Case Study/ })).toHaveAttribute("href", "/projects/newer-engine");
  await expect(page.getByText("No external deliverables available for this internal research case study.")).toBeVisible();
});

test("project page: an unknown project is not found", async ({ page }) => {
  await page.goto("/projects/no-such-project");
  await expect(page.getByRole("button", { name: "Search Site" })).toBeVisible(); // the site's 404 page
});
