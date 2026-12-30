import { expect, test } from "./fixtures";

for (const [path, what] of [
  ["/admin/dashboard", "the dashboard"],
  ["/admin/testimonials", "testimonials"],
  ["/admin/projects", "projects"],
  ["/admin/blog", "articles"],
]) {
  test(`bug 6: ${path} says when loading fails`, async ({ page, admin }) => {
    await admin.signIn(page);
    await page.route(/\/api\/(projects|blog|testimonials|contact)\b/, (route) =>
      route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"down"}' })
    );
    await page.goto(path);
    await expect(page.getByText(`Couldn't load ${what}`)).toBeVisible();
  });
}

test("bug 10: the same photo can be picked again after cancelling the crop", async ({ page, admin }) => {
  const photo = {
    name: "p.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"),
  };
  await admin.signIn(page);
  await page.goto("/admin/home");
  const input = page.locator("input[type=file][accept*='image']");
  const cropper = page.locator(".reactEasyCrop_Container");

  await expect(page.getByRole("button", { name: /Upload Photo|Change Photo/ })).toBeVisible();
  await input.setInputFiles(photo);
  await expect(cropper).toBeVisible();
  // A browser only reports a repeat pick if the field was emptied. (setInputFiles
  // fires "change" regardless, so the second pick alone would prove nothing.)
  await expect(input).toHaveValue("");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(cropper).toHaveCount(0);
  await input.setInputFiles(photo);
  await expect(cropper).toBeVisible();
});

test("bug 11: Cancel Edit drops unsaved link changes", async ({ page, admin }) => {
  await admin.json("/api/chatbot", { keywords: "teamwork", answer: "Yes", links: [{ label: "Saved label", url: "/about" }] });
  await admin.signIn(page);
  await page.goto("/admin/chatbot");
  await page.getByTitle("Edit Rule").click();
  const label = page.locator('input[value="Saved label"]');
  await label.press("End");
  await label.pressSequentially(" UNSAVED");
  await page.getByRole("button", { name: /Cancel/ }).click();
  await expect(page.getByText("Saved label").first()).toBeVisible();
  await expect(page.getByText("UNSAVED")).toHaveCount(0);
});

test("switching rules or leaving asks before dropping edits", async ({ page, admin }) => {
  await admin.json("/api/chatbot", { keywords: "teamwork", answer: "Yes" });
  await admin.signIn(page);
  await page.goto("/admin/chatbot");
  let asked = 0;
  page.on("dialog", (dialog) => {
    asked++;
    dialog.dismiss();
  });
  const answer = page.getByPlaceholder("Write the clear, concise answer the bot should provide...");
  await page.getByTitle("Edit Rule").click();
  await page.getByTitle("Edit Rule").click();
  expect(asked).toBe(0);
  await answer.pressSequentially(" edited");
  await page.getByTitle("Edit Rule").click();
  await page.locator('a[href="/admin/testimonials"]').first().click();
  expect(asked).toBe(2);
  await expect(answer).toHaveValue(/edited/);
});

test("recommendation form asks only when it has unsaved edits", async ({ page, admin }) => {
  await admin.json("/api/testimonials", { name: "Asha", quote: "Great" });
  await admin.signIn(page);
  await page.goto("/admin/testimonials");
  let asked = 0;
  page.on("dialog", (dialog) => {
    asked++;
    dialog.dismiss();
  });
  const name = page.getByPlaceholder("Name *");
  await page.getByRole("button", { name: "Edit" }).click();
  // Publishing from the card is already saved, so it is not an unsaved edit.
  await page.getByRole("button", { name: "Unpublish" }).click();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Add recommendation" }).click();
  expect(asked).toBe(0);
  await expect(name).toHaveValue("");
  await name.pressSequentially("Ravi");
  await page.getByRole("button", { name: "Edit" }).click();
  expect(asked).toBe(1);
  await expect(name).toHaveValue("Ravi");
});

test("bug 12: declined questions don't count as answered", async ({ page, admin }) => {
  await admin.db.collection("chatlogs").insertOne({ question: "weather", normalized: "weather", offTopic: true, createdAt: new Date() });
  await admin.signIn(page);
  await page.goto("/admin/insights");
  await expect(page.getByText("0%", { exact: true })).toBeVisible();
});

test("bug 13: blog links keep the address's capitals", async ({ page, admin }) => {
  await admin.form("/api/blog", "POST", { title: "Caps", slug: "My-Post", content: "text", published: "true" });
  await admin.signIn(page);
  await page.goto("/admin/blog");
  await expect(page.locator('a[href="/blog/My-Post"]')).toHaveCount(1);
});

test("bug 3: the editor shows why a save was refused", async ({ page, admin }) => {
  const { post } = await admin.form("/api/blog", "POST", { title: "Keep", slug: "keep", content: "text" });
  await admin.signIn(page);
  await page.goto(`/admin/blog/${post._id}`);
  await page.locator('input[value="Keep"]').fill("");
  await page.getByRole("button", { name: /Save/ }).first().click();
  await expect(page.getByText("The title cannot be empty.")).toBeVisible();
});

test("push alerts limit their length in the form", async ({ page, admin }) => {
  await admin.signIn(page);
  await page.goto("/admin/notifications");
  await expect(page.locator("input[maxlength='120']")).toHaveCount(1);
  await expect(page.locator("textarea[maxlength='400']")).toHaveCount(1);
});

test("the public menu is not shown in the admin panel", async ({ page, admin }) => {
  await admin.signIn(page);
  await page.goto("/admin/dashboard");
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toHaveCount(0);
  await page.goto("/about");
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeVisible();
});
