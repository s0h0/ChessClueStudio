import { test, expect } from "@playwright/test";
test("Studio coach preserves edits and offers hints and local play", async ({
  page,
}) => {
  await page.goto("./#studio");
  await page.getByText("New card", { exact: true }).first().click();
  const question = page.getByRole("textbox", { name: "Question", exact: true });
  await question.fill("Draft before training");
  await page.locator('#sections a[href="#coach"]').click();
  const coach = page.frameLocator(".studio-coach");
  await coach.locator("#topic").selectOption("trap");
  await coach.locator("#help").selectOption("off");
  await coach.locator("#question").fill("Welcher Zug ist der beste?");
  await coach.locator("#question").press("Enter");
  await expect(coach.locator("#reply")).toContainText("Aktiviere Hinweise");
  await expect(coach.locator("#hint")).toBeHidden();
  await coach.locator("#help").selectOption("manual");
  await coach.locator("#tip").click();
  await expect(coach.locator("#hint")).toContainText("Hinweis 1");
  for (const square of ["h5", "f7"])
    await coach.locator('[data-square="' + square + '"]').click();
  await expect(coach.locator("#comment")).toContainText("Gelöst");
  await coach.locator("#topic").selectOption("free");
  await coach.locator("#level").selectOption("1");
  await coach.locator("#question").fill("Was wäre mit e4?");
  await coach.locator("#question").press("Enter");
  await expect(coach.locator("#reply")).toContainText("e2 → e4");
  await expect(coach.locator("#mic")).toBeVisible();
  for (const square of ["e2", "e4"])
    await coach.locator('[data-square="' + square + '"]').click();
  await expect(coach.locator("#caption")).toContainText("Clue");
  await page.goBack();
  await expect(question).toHaveValue("Draft before training");
});
test("Coach deep link fits narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("./#coach");
  const coach = page.frameLocator(".studio-coach");
  await expect(coach.locator("#board button")).toHaveCount(64);
  await expect(coach.locator('#board button[tabindex="0"]')).toHaveCount(1);
  await coach.locator('[data-square="e2"]').press("ArrowUp");
  await expect(coach.locator('[data-square="e3"]')).toBeFocused();
  expect(
    await coach.locator("body").evaluate((el) => el.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
