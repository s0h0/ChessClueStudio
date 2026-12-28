import { test, expect, type Page } from "@playwright/test";
import { missions } from "../src/learning/catalogue";
import { tasks, progressKey } from "../src/learning/mastery";
const path = "/spiel/#learn";
const mission = (p: Page, i: number) =>
  p.locator('[data-mission="' + missions[i].id + '"]');
async function finish(p: Page, i: number) {
  for (const c of tasks(missions[i])
    .filter((c) => c.learning!.activity !== "checkpoint")
    .concat(
      tasks(missions[i])
        .filter((c) => c.learning!.activity === "checkpoint")
        .slice(0, 5),
    )) {
    await expect(p.locator(".lesson h1")).toHaveText(c.question.en);
    if (c.stage !== "P1") {
      await p.locator('[data-square="' + c.answer.en + '"]').click();
      await p.getByRole("button", { name: "Check", exact: true }).click();
      await expect(p.locator(".explain")).toContainText("Well done!");
    }
    await p.getByRole("button", { name: "Next", exact: true }).click();
  }
}
test("mobile Academy, keyboard, feedback, assisted checkpoint and persistence", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const external: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1") && !r.url().startsWith("data:"))
      external.push(new URL(r.url()).hostname);
  });
  await page.goto(path);
  await expect(mission(page, 1)).toBeDisabled();
  await page.screenshot({ path: info.outputPath("map.png"), fullPage: true });
  await mission(page, 0).click();
  await page.getByText("Weiter", { exact: true }).click();
  const field = page.locator('[data-square="a8"]');
  await field.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.getByText("Prüfen", { exact: true }).click();
  await expect(page.locator(".again")).toContainText("Reihe");
  await page.getByText("Weiter", { exact: true }).click();
  await expect(page.locator(".brief small")).toContainText("Neuer Versuch");
  await page.screenshot({ path: info.outputPath("lesson.png") });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.reload();
  await expect(mission(page, 0)).toHaveAttribute("data-state", "progress");
  await mission(page, 0).click();
  await expect(page.locator(".brief small")).toContainText("Neuer Versuch");
  await page.getByText("Übersicht", { exact: false }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Fortschritt zurücksetzen").click();
  await expect(mission(page, 0)).toHaveAttribute("data-state", "available");
  await mission(page, 0).click();
  for (const c of tasks(missions[0]).slice(0, 11)) {
    if (c.stage !== "P1") {
      if (c === tasks(missions[0])[6]) {
        await page.getByText(/Tipp 0/).click();
        await page.reload();
        await mission(page, 0).click();
        await expect(page.locator(".explain")).toContainText("Übung");
      }
      await page.locator('[data-square="' + c.answer.de + '"]').click();
      await page.getByText("Prüfen", { exact: true }).click();
    }
    await page.getByText("Weiter", { exact: true }).click();
  }
  await page.getByText("Zur Karte").click();
  await expect(mission(page, 1)).toBeDisabled();
  expect(external).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([
    progressKey,
  ]);
});
test("English path unlocks and persists independently of the quiz", async ({
  page,
}, info) => {
  test.setTimeout(180000);
  await page.goto(path);
  await page.getByLabel("Sprache / Language").selectOption("en");
  await page.screenshot({
    path: info.outputPath("desktop.png"),
    fullPage: true,
  });
  await mission(page, 0).click();
  for (let i = 0; i < 5; i++) {
    await finish(page, i);
    if (i < 4) await page.getByText("Next mission", { exact: true }).click();
  }
  await page.reload();
  await expect(mission(page, 4)).toHaveAttribute("data-state", "complete");
  await page.getByText("Üben", { exact: true }).click();
  await mission(page, 0).click();
  await expect(page.locator(".lesson")).toBeVisible();
  await page.getByText("Spielen", { exact: true }).click();
  await expect(page.getByText("Einzelspieler", { exact: true })).toBeVisible();
});
test("quality dashboard handles creation and direct navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("New card").click();
  await page.locator("nav").getByText("Curriculum").click();
  await page.locator(".qa summary").click();
  await expect(page.locator(".qa")).toContainText("Missing explanation");
  await page.locator(".qa button").first().click();
  await expect(page.getByText("Card editor", { exact: true })).toBeVisible();
});
