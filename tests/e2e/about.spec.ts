import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

const DRIVE = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view";

const PRS = [
  { project: "toolbox", title: "Fix the hinge", number: 12, url: "https://github.com/acme/toolbox/pull/12", mergedAt: "2026-05-02T10:00:00Z" },
  { project: "widget", title: "Add a spring", number: 7, url: "https://github.com/acme/widget/pull/7", mergedAt: "2026-05-01T10:00:00Z" },
  { project: "toolbox", title: "Oil the lock", number: 9, url: "https://github.com/acme/toolbox/pull/9", mergedAt: "2026-04-01T10:00:00Z" },
  { project: "gizmo", title: "Wind the clock", number: 4, url: "https://github.com/acme/gizmo/pull/4", mergedAt: "2026-03-01T10:00:00Z" },
  { project: "widget", title: "Trim the reed", number: 3, url: "https://github.com/acme/widget/pull/3", mergedAt: "2026-02-01T10:00:00Z" },
  { project: "sprocket", title: "True the wheel", number: 2, url: "https://github.com/acme/sprocket/pull/2", mergedAt: "2026-01-01T10:00:00Z" },
];

/** Saves the About data (through the API, which also refreshes the public cache) and opens the page. */
async function open(
  page: Page,
  admin: { json: (url: string, data: unknown, method: "PUT") => Promise<unknown> },
  about: object,
  { prs = PRS, path = "/about" } = {},
) {
  await admin.json("/api/about", about, "PUT");
  // No calls to the real GitHub from the test.
  await page.route("**/api/open-source", (route) => route.fulfill({ json: { items: prs } }));
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("ship them as real releases.");
}

const section = (page: Page, heading: string) =>
  page.locator("section").filter({ has: page.getByRole("heading", { name: heading, exact: true }) });

test("about: every section shows the saved content", async ({ page, admin }) => {
  await admin.form("/api/hero", "PUT", { gDriveResume: DRIVE, gDriveProfilePic: "" });
  await admin.form("/api/projects", "POST", {
    title: "Gadget v2.0 - A Test Tool (Beta)",
    slug: "gadget",
    description: "**Gadget** is a Next.js app. It has a second sentence.",
  });
  await open(page, admin, {
    bio: "A biography written for the test.",
    location: "Testville",
    availability: "Free from March",
    skills: ["Python", "Docker"],
    experience: [{ role: "Test Engineer", company: "Acme Labs", duration: "2024 - 2025", description: "Kept builds green." }],
    education: [{ degree: "B.Tech in Testing", institution: "Example Institute", year: "2026", cgpa: "9.1", percentage: "88%", relevantCoursework: ["Algorithms"] }],
    certifications: [{ name: "Certified Tester", issuer: "Example Board", date: "May 2025", url: "https://example.com/verify" }],
  });

  const nav = page.getByRole("navigation", { name: "On this page" });
  for (const name of ["What I've built", "Open source", "Experience", "Skills", "Certifications", "Education"]) {
    await expect(nav.getByRole("button", { name, exact: true })).toBeVisible();
  }

  for (const text of ["A biography written for the test.", "Testville", "Free from March"]) {
    await expect(page.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "Resume", exact: true })).toHaveAttribute("href", DRIVE.replace("/view", "/preview"));

  // The title is shortened, and only the first sentence of the description is shown.
  const built = section(page, "What I've built");
  await expect(built.getByRole("link", { name: "Gadget v2.0", exact: true })).toHaveAttribute("href", "/projects/gadget");
  await expect(built.getByText("Gadget is a Next.js app.", { exact: true })).toBeVisible();

  // The four newest pull requests are grouped by repository, and each one is labelled.
  const oss = section(page, "Open source");
  await expect(oss.getByRole("heading", { level: 3 })).toHaveText(["toolbox", "widget", "gizmo"]);
  await expect(oss.getByRole("link", { name: /Oil the lock/ })).toHaveAttribute("href", "https://github.com/acme/toolbox/pull/9");
  await expect(oss.getByText("AI-assisted")).toHaveCount(4);
  await expect(oss.getByRole("link", { name: /Trim the reed/ })).toHaveCount(0);

  // The rest open in place.
  await oss.getByRole("button", { name: "Show all (6) pull requests" }).click();
  await expect(oss.getByRole("heading", { level: 3 })).toHaveText(["toolbox", "widget", "gizmo", "sprocket"]);
  await expect(oss.getByRole("link", { name: /True the wheel/ })).toHaveAttribute("href", "https://github.com/acme/sprocket/pull/2");
  await expect(oss.getByText("AI-assisted")).toHaveCount(6);

  const experience = section(page, "Experience");
  for (const text of ["Test Engineer", "Acme Labs", "2024 - 2025", "Kept builds green."]) {
    await expect(experience.getByText(text, { exact: true })).toBeVisible();
  }

  const education = section(page, "Education");
  for (const text of ["B.Tech in Testing", "Example Institute", "2026", "CGPA 9.1, Score 88%", "Coursework: Algorithms"]) {
    await expect(education.getByText(text, { exact: true })).toBeVisible();
  }

  const skills = section(page, "Skills");
  for (const text of ["Python", "Docker"]) await expect(skills.getByText(text, { exact: true })).toBeVisible();

  const credentials = section(page, "Certifications");
  for (const text of ["Certified Tester", "Example Board", "May 2025"]) {
    await expect(credentials.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(credentials.getByRole("link", { name: "Verify credential", exact: true })).toHaveAttribute("href", "https://example.com/verify");

  await expect(page.getByRole("link", { name: "Check job fit", exact: true })).toBeVisible();
});

test("about: sections without content are left out", async ({ page, admin }) => {
  await open(page, admin, { bio: "Only a biography." });
  await expect(page.getByText("Only a biography.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open source", exact: true })).toBeVisible();
  for (const name of ["Experience", "Education", "Skills", "Certifications"]) {
    await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
    await expect(page.getByRole("heading", { name, exact: true })).toHaveCount(0);
  }
});

/** Enough pull requests that collapsing removes several screens of rows. */
const MANY = Array.from({ length: 30 }, (_, i) => ({
  project: `repo${i % 3}`,
  title: `Change ${i + 1}`,
  number: 100 - i,
  url: `https://github.com/acme/repo${i % 3}/pull/${100 - i}`,
  mergedAt: new Date(Date.UTC(2026, 0, 31 - i)).toISOString(),
}));

// On /about the window scrolls; on Home the About slide does.
for (const path of ["/about", "/#about"]) {
  test(`about: the pull request list expands and collapses on ${path}`, async ({ page, admin }) => {
    await page.setViewportSize({ width: 390, height: 740 });
    await open(page, admin, { bio: "Only a biography." }, { prs: MANY, path });

    const oss = section(page, "Open source");
    const showAll = oss.getByRole("button", { name: "Show all (30) pull requests" });
    await expect(showAll).toHaveAttribute("aria-expanded", "false");
    await expect(oss.getByRole("link")).toHaveCount(4);
    expect((await showAll.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    await showAll.click();
    const showLess = oss.getByRole("button", { name: "Show less pull requests" });
    await expect(showLess).toHaveAttribute("aria-expanded", "true");
    await expect(oss.getByRole("link")).toHaveCount(30);

    await showLess.click();
    await expect(oss.getByRole("link")).toHaveCount(4);
    // The reader is still at the button, not far below the section.
    await expect(showAll).toBeInViewport();
  });
}

test("about: four pull requests need no button", async ({ page, admin }) => {
  await open(page, admin, { bio: "Only a biography." }, { prs: PRS.slice(0, 4) });
  const oss = section(page, "Open source");
  await expect(oss.getByRole("link", { name: /Wind the clock/ })).toBeVisible();
  await expect(oss.getByRole("link")).toHaveCount(4);
  await expect(oss.getByRole("button")).toHaveCount(0);
});
