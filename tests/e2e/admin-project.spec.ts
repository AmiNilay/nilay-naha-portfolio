import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const DRIVE = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view";
const THUMB = "https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQrStUvWx&sz=w1000";

// Exactly what "Insert Table Spec" puts into an empty description, spacing included.
const TABLE = `

<table style="width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; border: 1px solid rgba(150, 150, 150, 0.2); border-radius: 8px; overflow: hidden;">
  <thead>
    <tr style="background-color: rgba(120, 120, 120, 0.08);">
      <th style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px; font-weight: 600; text-align: left;">Feature</th>
      <th style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px; font-weight: 600; text-align: left;">Technology</th>
      <th style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px; font-weight: 600; text-align: left;">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px;">Core Engine</td>
      <td style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px;">Next.js & TypeScript</td>
      <td style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px;">Production</td>
    </tr>
  </tbody>
</table>

`;

type Admin = { signIn: (p: Page) => Promise<void> };

async function open(page: Page, admin: Admin, id = "new") {
  await admin.signIn(page);
  await page.route("**/drive.google.com/**", (r) => r.abort());
  await page.goto(`/admin/projects/${id}`);
  await expect(page.getByRole("button", { name: "Save Project" })).toBeVisible();
}

const toast = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text });
const box = (page: Page, placeholder: string) => page.getByPlaceholder(placeholder, { exact: true });
const description = (page: Page) => page.locator("textarea[placeholder^='<h2>']");

const FIELDS: [string, string, string][] = [
  ["title", "e.g. Autonomous Yield Prediction Engine", "My Project"],
  ["slug", "yield-prediction-engine", "my-project"],
  ["role", "Lead Systems Architect", "Builder"],
  ["githubLink", "https://github.com/nilaynaha/repo", "https://github.com/example/repo"],
  ["liveLink", "https://app.nilaynaha.dev", "https://example.com"],
  ["appLink", "Play Store or installer link", "https://example.com/app"],
  ["demoEmbed", "StackBlitz, CodeSandbox, CodePen, Hugging Face Space, Replit, YouTube or your deployed app URL", "https://stackblitz.com/edit/x"],
];

test("project editor: a new project is saved with every field, then shown again", async ({ page, admin }) => {
  const blog = await admin.db.collection("posts").insertOne({ title: "An article", slug: "an-article", content: "x", published: true });
  await open(page, admin);
  await expect(page.getByRole("heading", { name: "New Portfolio Project" })).toBeVisible();
  for (const [, placeholder, value] of FIELDS) await box(page, placeholder).fill(value);
  await page.locator("select").first().selectOption("Draft");
  await page.locator("select").last().selectOption({ label: "An article" });
  await page.locator("input[type=datetime-local]").fill("2026-01-15T10:30");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Borderless" }).click();
  for (const tag of ["Python", "Docker", "Python", "Mongo"]) {
    await box(page, "e.g. Next.js, PyTorch, GraphQL...").fill(tag);
    await box(page, "e.g. Next.js, PyTorch, GraphQL...").press("Enter");
  }
  await page.locator("span", { hasText: /^Mongo$/ }).getByRole("button").click();
  await box(page, "Paste Google Drive share URL or <iframe> embed...").fill(DRIVE);
  await page.getByRole("button", { name: "Extract" }).click();
  await expect(toast(page, "Google Drive source processed!")).toBeVisible();
  await expect(box(page, "Paste Google Drive share URL or <iframe> embed...")).toHaveValue(THUMB);
  await description(page).fill("The description");
  await box(page, "What problem did this solve, and for whom?").fill("The problem");
  await page.getByRole("button", { name: "Add metric" }).click();
  await box(page, "Label (Latency)").fill("Speed");
  await box(page, "Value (120 ms)").fill("1 ms");
  await page.getByRole("button", { name: "Save Project" }).click();
  await expect(toast(page, "Project created successfully!")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/projects$/);

  const project = (await admin.db.collection("projects").findOne({}))!;
  for (const [field, , value] of FIELDS) expect(project[field], field).toBe(value);
  expect(project).toMatchObject({
    status: "Draft",
    featured: true,
    frameStyle: "None",
    relatedBlog: String(blog.insertedId),
    tags: ["Python", "Docker"],
    gDriveImage: THUMB,
    description: "The description",
    problem: "The problem",
    image: "",
  });
  expect(project.metrics).toEqual([{ label: "Speed", value: "1 ms", hint: "" }]);
  expect(project.publishDate).toEqual(new Date("2026-01-15T10:30"));

  await page.goto(`/admin/projects/${project._id}`);
  await expect(page.getByRole("heading", { name: "My Project" })).toBeVisible();
  for (const [, placeholder, value] of FIELDS) await expect(box(page, placeholder)).toHaveValue(value);
  await expect(page.locator("select").first()).toHaveValue("Draft");
  await expect(page.locator("select").last()).toHaveValue(String(blog.insertedId));
  await expect(page.locator("input[type=datetime-local]")).toHaveValue("2026-01-15T10:30");
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(box(page, "Label (Latency)")).toHaveValue("Speed");
});

test("project editor: an existing project is updated, not duplicated", async ({ page, admin }) => {
  await admin.form("/api/projects", "POST", { title: "Old", slug: "old", description: "Body", tags: "A,B", status: "Published" });
  const { _id } = (await admin.db.collection("projects").findOne({}))!;
  await open(page, admin, String(_id));
  await box(page, "e.g. Autonomous Yield Prediction Engine").fill("Renamed");
  await page.locator("span", { hasText: /^A$/ }).getByRole("button").click();
  await page.getByRole("button", { name: "Save Project" }).click();
  await expect(toast(page, "Project updated successfully!")).toBeVisible();
  const all = await admin.db.collection("projects").find().toArray();
  expect(all).toHaveLength(1);
  expect(all[0]).toMatchObject({ title: "Renamed", slug: "old", description: "Body", tags: ["B"] });
});

test("project editor: slug, required fields and topic chips", async ({ page, admin }) => {
  await open(page, admin);
  await page.getByRole("button", { name: "Save Project" }).click();
  await expect(toast(page, "Please specify both Title and Slug.")).toBeVisible();
  await box(page, "e.g. Autonomous Yield Prediction Engine").fill("  Hello, World  2! ");
  await page.getByRole("button", { name: "Auto-Generate" }).click();
  await expect(box(page, "yield-prediction-engine")).toHaveValue("hello-world-2");
  const chip = page.locator("button[aria-pressed]").first();
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  // The server refuses a project without a description, and the editor says why.
  await page.getByRole("button", { name: "Save Project" }).click();
  await expect(toast(page, "Error:")).toBeVisible();
});

test("project editor: table insert, rendered view and QuickLook preview", async ({ page, admin }) => {
  await open(page, admin);
  await page.getByRole("button", { name: "Insert Table Spec" }).click();
  await expect(toast(page, "Responsive table markup inserted!")).toBeVisible();
  expect(await description(page).inputValue()).toBe(TABLE);
  await page.getByRole("button", { name: "Rendered View" }).click();
  await expect(page.getByRole("cell", { name: "Core Engine" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Insert Table Spec" })).toHaveCount(0);

  await page.getByRole("button", { name: "QuickLook Preview" }).click();
  await expect(page.getByText("QuickLook Preview — Untitled Project")).toBeVisible();
  await page.getByTitle("Close", { exact: true }).click();
  await expect(page.getByText("QuickLook Preview — Untitled Project")).toHaveCount(0);
});

test("project editor: cover image is previewed, cropped, restored and removed", async ({ page, admin }) => {
  await open(page, admin);
  const input = page.locator("#image-upload");
  await input.setInputFiles({ name: "big.png", mimeType: "image/png", buffer: Buffer.alloc(5 * 1024 * 1024) });
  await expect(page.getByText("Image file exceeds the 4.5MB threshold.")).toBeVisible();

  const cover = page.getByRole("img", { name: "Cover Preview" });
  await input.setInputFiles({ name: "p.png", mimeType: "image/png", buffer: PNG });
  await expect(cover).toHaveAttribute("src", /^blob:/);
  const apply = page.getByRole("button", { name: "Apply Crop" });
  const crop = page.getByTitle("Crop or Reframe image");
  await crop.click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(apply).toHaveCount(0);
  await crop.click();
  await page.getByRole("button", { name: "1:1" }).click();
  await apply.click();
  await expect(toast(page, "Cropped image applied successfully!")).toBeVisible();
  await crop.click();
  await page.getByRole("button", { name: "Use Original (No Crop)" }).click();
  await expect(toast(page, "Original image applied without any crop!")).toBeVisible();
  await page.getByTitle("Remove Image").click();
  await expect(page.getByText("No Image Uploaded")).toBeVisible();

  // The test server has no upload token, so saving a new image must fail loudly.
  await input.setInputFiles({ name: "p.png", mimeType: "image/png", buffer: PNG });
  await box(page, "e.g. Autonomous Yield Prediction Engine").fill("With image");
  await box(page, "yield-prediction-engine").fill("with-image");
  await description(page).fill("Body");
  await page.getByRole("button", { name: "Save Project" }).click();
  await expect(toast(page, "Error:")).toBeVisible();
  expect(await admin.db.collection("projects").countDocuments()).toBe(0);
});

test("project editor: says when loading fails", async ({ page, admin }) => {
  await admin.signIn(page);
  await page.goto("/admin/projects/000000000000000000000000");
  await expect(page.getByText("Couldn't load this project")).toBeVisible();
});
