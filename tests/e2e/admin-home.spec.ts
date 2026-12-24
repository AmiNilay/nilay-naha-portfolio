import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const DRIVE = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view";

async function open(page: Page, admin: { signIn: (p: Page) => Promise<void> }) {
  await admin.signIn(page);
  await page.goto("/admin/home");
  await expect(page.getByRole("heading", { name: "Hero & Home Studio" })).toBeVisible();
}

const save = async (page: Page) => {
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "updated successfully" })).toBeVisible();
};

test("home editor: every text field is saved and shown again", async ({ page, admin }) => {
  await open(page, admin);
  const values: [string, string, string][] = [
    ["siteTitle", "e.g. Nilay Naha - Software Engineer", "Tab title"],
    ["siteSubtitle", "e.g. Software Engineer", "Main title"],
    ["badgeText", "e.g. Software Developer (Python)", "Badge words"],
    ["line1Bold", "Line 1 Bold (e.g. Build)", "Make"],
    ["line1Accent", "Line 1 Accent (e.g. clean backends)", "tidy code"],
    ["line2Bold", "Line 2 Bold (e.g. ship)", "test"],
    ["line2Accent", "Line 2 Accent (e.g. real products)", "everything"],
    ["subtitle", "Write your hero subtitle statement...", "A short statement"],
    ["socialGithub", "GitHub URL", "https://github.com/example"],
    ["socialLinkedin", "LinkedIn URL", "https://linkedin.com/in/example"],
    ["socialTwitter", "Twitter / X URL (Optional)", "https://x.com/example"],
    ["socialInstagram", "Instagram URL (Optional)", "https://instagram.com/example"],
    ["bookingUrl", "Book-a-call link, e.g. https://cal.com/your-name (Optional, shows on Contact)", "https://cal.com/example"],
    ["socialEmail", "Email Address", "someone@example.com"],
    ["stat1Value", "5+", "7+"],
    ["stat1Label", "Projects Built", "Apps"],
    ["stat2Value", "100%", "90%"],
    ["stat2Label", "Open Source", "Coverage"],
    ["stat3Value", "AIML", "ML"],
    ["stat3Label", "Class of 2026", "Focus"],
    ["portfolioLastUpdated", "e.g. Actively Seeking Python / Backend Engineering Roles", "Open to work"],
  ];
  for (const [, placeholder, value] of values) await page.getByPlaceholder(placeholder, { exact: true }).fill(value);
  await page.getByRole("checkbox").uncheck();
  await page.getByRole("slider", { name: "Marquee speed" }).fill("100");
  await save(page);

  const hero = await admin.db.collection("heros").findOne({});
  for (const [field, , value] of values) expect(hero?.[field], field).toBe(value);
  expect(hero?.showAvailability).toBe(false);
  expect(Number(hero?.techMarqueeSpeed)).toBe(30);
  expect(hero?.title).toContain("tidy code");

  await page.reload();
  for (const [, placeholder, value] of values) await expect(page.getByPlaceholder(placeholder, { exact: true })).toHaveValue(value);
  await expect(page.getByRole("checkbox")).not.toBeChecked();
});

test("home editor: tech stack items can be reordered and removed", async ({ page, admin }) => {
  await admin.form("/api/hero", "PUT", { techStack: "Python, Docker, MongoDB" });
  await open(page, admin);
  await page.getByRole("button", { name: "Move Docker left" }).click();
  await page.getByRole("button", { name: "Remove MongoDB" }).click();
  await save(page);
  expect((await admin.db.collection("heros").findOne({}))?.techStack).toBe("Docker, Python");
});

test("home editor: a photo is cropped before saving, and a failed upload is reported", async ({ page, admin }) => {
  await open(page, admin);
  const input = page.locator("input[type=file][accept*='image']");
  await input.setInputFiles({ name: "p.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("heading", { name: "Crop Profile Photo" })).toBeVisible();
  await page.getByRole("button", { name: "Save Crop" }).click();
  await expect(page.getByRole("img", { name: "Preview" })).toHaveAttribute("src", /^blob:/);
  // The test server has no upload token, so the save must fail loudly.
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Save Failed" })).toBeVisible();
});

test("home editor: a GIF skips the cropper", async ({ page, admin }) => {
  await open(page, admin);
  await page.locator("input[type=file][accept*='image']").setInputFiles({ name: "a.gif", mimeType: "image/gif", buffer: PNG });
  await expect(page.getByRole("img", { name: "Preview" })).toHaveAttribute("src", /^blob:/); // shown as it is
  await expect(page.getByRole("heading", { name: "Crop Profile Photo" })).toHaveCount(0);
});

test("home editor: photo and resume can be removed", async ({ page, admin }) => {
  await admin.form("/api/hero", "PUT", { gDriveProfilePic: DRIVE, gDriveResume: DRIVE });
  await open(page, admin);
  await page.getByTitle("Remove Photo").click();
  await page.getByTitle("Remove Resume").click();
  await expect(page.getByRole("button", { name: "Upload Photo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Upload PDF Resume" })).toBeVisible();
  await save(page);
  const hero = await admin.db.collection("heros").findOne({});
  expect([hero?.gDriveProfilePic, hero?.gDriveResume]).toEqual(["", ""]);
});

test("home editor: resume choice and Drive links", async ({ page, admin }) => {
  await open(page, admin);
  await page.locator("input[type=file][accept='.pdf']").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
  await expect(page.getByText("cv.pdf")).toBeVisible();

  const extract = page.getByRole("button", { name: "Extract" });
  await page.getByPlaceholder("Paste G-Drive link...").fill("not a link");
  await extract.first().click();
  await expect(page.getByText("Invalid Google Drive Image URL")).toBeVisible();
  await page.getByPlaceholder("Paste G-Drive PDF link...").fill(DRIVE);
  await extract.last().click();
  await expect(page.getByText("Resume link extracted successfully!")).toBeVisible();
});

test("home editor: says when loading fails", async ({ page, admin }) => {
  await admin.signIn(page);
  await page.route("**/api/hero", (route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" }));
  await page.goto("/admin/home");
  await expect(page.getByText("Couldn't load the home page settings")).toBeVisible();
});
