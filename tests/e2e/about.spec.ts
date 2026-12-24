import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

const ORIGIN = "http://localhost:3124";
const DRIVE = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view";

/** Saves the About data (through the API, which also refreshes the public cache) and opens the page. */
async function open(page: Page, admin: { signIn: (p: Page) => Promise<void> }, about: object) {
  await admin.signIn(page);
  const saved = await page.request.put("/api/about", { data: about, headers: { origin: ORIGIN } });
  expect(saved.ok()).toBe(true);
  // No calls to the real GitHub from the test.
  await page.route("**/api/github", (route) => route.fulfill({ json: { activity: [], repos: [] } }));
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Precision & Purpose.");
}

const section = (page: Page, heading: string) =>
  page.locator("section").filter({ has: page.getByRole("heading", { name: heading, exact: true }) });

test("about: every section shows the saved content", async ({ page, admin }) => {
  await admin.form("/api/hero", "PUT", { gDriveResume: DRIVE, gDriveProfilePic: "" });
  await open(page, admin, {
    bio: "A biography written for the test.",
    location: "Testville",
    availability: "Free from March",
    skills: ["Python", "Docker"],
    experience: [{ role: "Test Engineer", company: "Acme Labs", duration: "2024 - 2025", description: "Kept builds green." }],
    education: [{ degree: "B.Tech in Testing", institution: "Example Institute", year: "2026", cgpa: "9.1", percentage: "88%", relevantCoursework: ["Algorithms"] }],
    certifications: [{ name: "Certified Tester", issuer: "Example Board", date: "May 2025", url: "https://example.com/verify" }],
  });

  for (const name of ["Overview", "Experience", "Education", "Technical Arsenal", "Credentials"]) {
    await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  }

  const story = page.locator("section").filter({ hasText: "Background & Vision" });
  for (const text of ["A biography written for the test.", "Testville", "Free from March"]) {
    await expect(story.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(story.getByRole("link", { name: "Download Resume", exact: true })).toBeVisible();
  await expect(story.getByRole("button", { name: "Copy Email", exact: true })).toBeVisible();

  const glance = section(page, "Core Specialization");
  await expect(glance.getByText("Free from March", { exact: true })).toBeVisible();

  const experience = section(page, "Work Experience");
  for (const text of ["Test Engineer", "Acme Labs", "2024 - 2025", "Kept builds green."]) {
    await expect(experience.getByText(text, { exact: true })).toBeVisible();
  }

  const education = section(page, "Education Journey");
  for (const text of ["B.Tech in Testing", "Example Institute", "2026", "CGPA: 9.1", "Score: 88%", "Algorithms"]) {
    await expect(education.getByText(text, { exact: true })).toBeVisible();
  }

  const skills = section(page, "Technical Arsenal");
  for (const text of ["Python", "Docker"]) await expect(skills.getByText(text, { exact: true })).toBeVisible();

  const credentials = section(page, "Verified Certifications");
  for (const text of ["Certified Tester", "Example Board", "May 2025"]) {
    await expect(credentials.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(credentials.getByRole("link", { name: "Verify Credential", exact: true })).toHaveAttribute("href", "https://example.com/verify");

  await expect(page.getByRole("heading", { name: "Let's Build Something Exceptional.", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "View Resume", exact: true })).toBeVisible();
});

test("about: sections without content are left out", async ({ page, admin }) => {
  await open(page, admin, { bio: "Only a biography." });
  await expect(page.getByText("Only a biography.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Technical Arsenal", exact: true })).toBeVisible();
  for (const name of ["Experience", "Education", "Credentials"]) {
    await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
  }
  for (const name of ["Work Experience", "Education Journey", "Verified Certifications"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toHaveCount(0);
  }
});
