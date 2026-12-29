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
  await expect(coach.locator("#level")).toHaveValue("1");
  await expect(coach.locator("#mode")).toHaveValue("guided");
  await coach.locator("#mode").selectOption("lab");
  await coach.locator("#topic").selectOption("mate");
  await coach.locator("#start").click();
  await expect(coach.locator("#example")).toBeVisible();
  await expect(coach.locator("#hint")).toBeHidden();
  await expect(coach.locator("#arrows polyline")).toHaveCount(0);
  await coach.locator("#example").click();
  await expect(coach.locator("#hint")).toContainText("h5 → f7");
  for (const square of ["h5", "f7"])
    await coach.locator('[data-square="' + square + '"]').click();
  await expect(coach.locator("#comment")).toContainText("Gelöst");
  await coach.locator("#reset").click();
  await coach.locator("#mode").selectOption("free");
  await coach.locator("#level").selectOption("1");
  await coach.locator("#start").click();
  await expect(coach.locator("#engine")).toContainText("Stockfish 19", {
    timeout: 10000,
  });
  await coach.locator(".compose summary").click();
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
  await coach.locator("#start").click();
  await expect(coach.locator("#board button")).toHaveCount(64);
  await expect(coach.locator('#board button[tabindex="0"]')).toHaveCount(1);
  await coach.locator('[data-square="e2"]').press("ArrowUp");
  await expect(coach.locator('[data-square="e3"]')).toBeFocused();
  expect(
    await coach.locator("body").evaluate((el) => el.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("Black, resume, branch and stable timeline", async ({ page }) => {
  await page.goto("./coach/");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#side", "b");
  await page.selectOption("#pace", "100");
  await page.click("#start");
  await expect(page.locator("#board button").first()).toHaveAttribute(
    "data-square",
    "h1",
  );
  await expect(page.locator("#timeline button")).toHaveCount(1);
  await expect(page.locator("#status")).toContainText("Du bist am Zug");
  for (const s of ["e7", "e5"]) await page.click('[data-square="' + s + '"]');
  await expect(page.locator("#timeline button")).toHaveCount(3);
  await page.click("#back");
  await page.click("#branch");
  await expect(page.locator("#summary")).toContainText("Übungszweig");
  await page.click("#branch");
  await expect(page.locator("#timeline button")).toHaveCount(3);
  await page.reload();
  await page.click("#resume");
  await expect(page.locator("#timeline button")).toHaveCount(3);
});
test("Fork requires follow-up, transfer withholds hints", async ({ page }) => {
  await page.goto("./coach/");
  await page.selectOption("#mode", "tactics");
  await page.selectOption("#topic", "fork");
  await page.click("#start");
  await page.click("#example");
  await expect(page.locator("#hint")).toContainText("b5 → c7");
  for (const s of ["b5", "c7"]) await page.click('[data-square="' + s + '"]');
  await page.click("#example");
  await expect(page.locator("#hint")).toContainText("c7 → a8");
  for (const s of ["c7", "a8"]) await page.click('[data-square="' + s + '"]');
  await expect(page.locator("#caption")).toContainText("Mit Hilfe");
  await page.click("#reset");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#stage", "3");
  await page.click("#start");
  await expect(page.locator("#tip")).toBeDisabled();
  await page.click("#danger");
  await expect(page.locator("#reply")).toContainText("selbstständig");
  await expect(page.locator("#hint")).toBeHidden();
  await expect(page.locator("#arrows polyline")).toHaveCount(0);
});
test("Unassisted transfer does not reveal the next move in comments, chat or timeline", async ({
  page,
}) => {
  await page.goto("./coach/");
  await page.selectOption("#mode", "tactics");
  await page.selectOption("#topic", "fork");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#stage", "3");
  await page.selectOption("#help", "off");
  await page.selectOption("#pace", "100");
  await page.click("#start");
  await expect(page.locator("#status")).toContainText("Du bist am Zug");
  await expect(page.locator("#comment")).not.toContainText("Suche zwei Ziele");
  for (const s of ["f4", "e6"]) await page.click('[data-square="' + s + '"]');
  await expect(page.locator("#timeline button")).toHaveCount(2);
  await page.click("#why");
  for (const id of ["comment", "reply", "timeline"])
    await expect(page.locator("#" + id)).not.toContainText("c7");
  await expect(page.locator("#hint")).toBeHidden();
  await expect(page.locator("#example")).toBeHidden();
});
