import { expect, test } from "./fixtures";

test("chat: open, ask a question, ask for the resume", async ({ page }) => {
  await page.route("**/api/hero", (route) => route.fulfill({ json: {} }));
  await page.route("**/api/chat", (route) => route.fulfill({ json: { reply: "Mocked answer.", emotion: "happy" } }));

  await page.goto("/contact");
  await page.getByRole("button", { name: "Open chat assistant", exact: true }).click();
  const chat = page.getByRole("dialog", { name: "Chat with Nilay's assistant", exact: true });
  const question = chat.getByRole("textbox", { name: "Your question", exact: true });

  await question.fill("What does he do?");
  await chat.getByRole("button", { name: "Send", exact: true }).click();
  await expect(chat.getByText("Mocked answer.", { exact: true })).toBeVisible();

  // The resume trigger answers in the widget, with no uploaded resume to link to.
  await question.fill("résumé");
  await question.press("Enter");
  await expect(chat.getByRole("link", { name: "View / download resume", exact: true })).toHaveAttribute("href", "/resume/tailored");
});
