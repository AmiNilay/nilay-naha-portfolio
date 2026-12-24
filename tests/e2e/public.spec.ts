import { expect, test } from "./fixtures";

test.describe("dark-mode device", () => {
  test.use({ colorScheme: "dark" });

  test("bug 4: the first click on the theme button switches to light", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.locator("[aria-label*='Theme' i]:visible").first().click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });

  test("bug 5: swiping inside the chat does not change the page", async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    const swipeLeft = async () => {
      const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: 300 }] });
      await touch("touchStart", 320);
      await touch("touchMove", 180);
      await touch("touchMove", 60);
      await touch("touchEnd");
    };

    await page.goto("/projects");
    await page.getByRole("button", { name: "Open chat assistant" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await swipeLeft();
    await page.waitForTimeout(1500);
    expect(new URL(page.url()).pathname).toBe("/projects");
  });
});

test("bug 8: project search finds tech tags", async ({ page, admin }) => {
  await admin.form("/api/projects", "POST", { title: "Alpha", slug: "alpha", description: "first", tags: "Zig" });
  await page.goto("/projects");
  await expect(page.getByText("Alpha").first()).toBeVisible();
  await page.getByPlaceholder(/search/i).fill("zig");
  await expect(page.getByText("Alpha").first()).toBeVisible();
  await expect(page.getByText(/No matching/i)).toHaveCount(0);
});

test("bug 7: the contact fields have length limits", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator("#contact-message")).toHaveAttribute("maxlength", "5000");
});

test("bug 17: a missing home photo falls back to the Drive link", async ({ page, admin }) => {
  const id = "1AbCdEfGhIjKlMnOpQrStUvWx";
  await admin.form("/api/hero", "PUT", { gDriveProfilePic: `https://drive.google.com/file/d/${id}/view` });
  await admin.db.collection("heros").updateOne({}, { $set: { profilePic: "http://localhost:3124/missing-photo.png" } });
  await admin.form("/api/hero", "PUT", { title: "Refresh the cache" });

  const driveRequest = page.waitForRequest((r) => r.url().includes(id), { timeout: 20_000 });
  await page.goto("/");
  await driveRequest;
});

test("bug 18: the sitemap lists every public page", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const route of ["/match", "/ai", "/api-docs"]) expect(xml).toContain(`${route}</loc>`);
});

test("bug 19: Ctrl+K works with Caps Lock on", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("[aria-label*='Theme' i]:visible").first()).toBeVisible();
  await page.keyboard.press("Control+Shift+K"); // sends "K", as Caps Lock does
  await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
});
