import { test, expect } from "@playwright/test";
import before from "../tests/exercises-before.json" with { type: "json" };
import table from "../docs/navigation.json" with { type: "json" };
import { missions } from "../src/learning/catalogue";
import { version } from "../src/pool/engine";
import { tasks } from "../src/learning/mastery";
for (const [width, height] of [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1280, 800],
]) {
  test("suite start and responsive navigation " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#suite");
    const img = page.locator(".first-move img");
    await expect(img).toHaveAttribute("src", /png$/);
    await expect(img).toHaveAttribute("alt", /e2.*e4/);
    await expect
      .poll(() => img.evaluate((i) => (i as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    const start = page.locator(".trail-go");
    await expect(start).toBeInViewport({ ratio: 1 });
    await start.click();
    await expect(page.locator(".lesson")).toHaveAttribute(
      "data-task",
      tasks(missions[0])[0].id,
    );
    const trigger = page.locator("button.menu[aria-controls=sections]");
    const links = page.locator("#sections > a");
    const rows = table.filter((r) => r[0] === "main");
    for (const [index, row] of rows.entries()) {
      if (await trigger.isVisible()) await trigger.press("Enter");
      await expect(links).toHaveText(rows.map((r) => String(r[3])));
      await page.locator(".suite-home").focus();
      for (let j = 0; j <= index; j++) await page.keyboard.press("Tab");
      await expect(links.nth(index)).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(row[2] + "$"));
      await page.reload();
      await expect(links.nth(index)).toHaveAttribute("aria-current", "page");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  });
}
test("demo changes and can be stopped", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const img = page.locator(".first-move img");
  const frame = () => img.screenshot({ timeout: 5000 });
  const first = await frame();
  await expect.poll(async () => !(await frame()).equals(first)).toBe(true);
  await page.getByText("Animation anhalten").click();
  await expect(img).toHaveAttribute("src", /png$/);
});
test("shared exercise index and mission resume", async ({ page }) => {
  await page.goto("/#suite");
  await page.locator(".trail-go").click();
  await page.getByText("Weiter", { exact: true }).click();
  const lesson = page.locator(".lesson");
  await expect(lesson).toHaveAttribute("data-task", tasks(missions[0])[1].id);
  await page.locator('#sections [href="#learn"]').click();
  await page.locator(".exercise-index summary").click();
  const select = page.locator(".exercise-index select");
  expect(
    await select
      .locator("option")
      .evaluateAll((opts) =>
        opts.slice(1).map((o) => (o as HTMLOptionElement).value),
      ),
  ).toEqual(before.practice);
  await select.selectOption(before.practice[0]);
  await page.getByText("Einzelaufgabe starten").click();
  await expect(page.locator("[data-exercise]")).toHaveAttribute(
    "data-exercise",
    before.practice[0],
  );
  await page.locator('.pool-question [data-square="a8"]').click();
  await expect(page.locator(".pool-result")).toBeVisible();
  const turns = () =>
    page.evaluate(
      (k) => JSON.parse(localStorage.getItem(k) ?? "{}").turn,
      "chessclue.recall.v1." + version,
    );
  expect(await turns()).toBe(1);
  await page.reload();
  expect(await turns()).toBe(1);
  await page.getByText("Lernpfad fortsetzen", { exact: true }).click();
  await expect(lesson).toHaveAttribute("data-task", tasks(missions[0])[1].id);
  await page.goto("/#suite");
  await page.locator(".trail-go").click();
  await expect(lesson).toHaveAttribute("data-task", tasks(missions[0])[1].id);
});
test("previous training and room links retain their destinations", async ({
  page,
}) => {
  await page.goto("/#train");
  await expect(page.locator(".training-grid")).toBeVisible();
  await page.goto("/#spielen/raum/abc234");
  await expect(page.getByLabel("Raumcode")).toHaveValue("ABC234");
  await page.goBack();
  await expect(page.locator(".training-grid")).toBeVisible();
});
test("legacy practice link cannot start a graded checkpoint", async ({
  page,
}) => {
  await page.goto("/#train");
  await page.getByText("Jetzt trainieren", { exact: true }).click();
  await expect(page.locator(".lesson .brief small")).toContainText("Üben");
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("clue.mission.resume.v1")),
    )
    .toBeNull();
});

test("Lernen opens both existing rounds and returns to the learning page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/#learn");
  await page.locator(".learning-rounds").getByText("Entdeckerrunde").click();
  await expect(page.locator(".pool-panel")).toContainText("Entdeckerrunde");
  await page.getByRole("button", { name: "Runde starten" }).click();
  await expect(page.locator(".pool-question")).toBeVisible();
  await page.getByRole("button", { name: /Schließen/ }).click();
  await expect(page).toHaveURL(/#learn$/);
  await page.locator(".learning-rounds").getByText("Einzelspieler").click();
  await expect(page.locator(".matchbar")).toContainText("Runde 1/5");
  await page.getByRole("button", { name: "Beenden", exact: true }).click();
  await expect(page).toHaveURL(/#learn$/);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page
    .locator("#sections")
    .getByRole("link", { name: "Mehrspieler" })
    .click();
  await expect(
    page.getByRole("button", { name: "Online spielen", exact: true }),
  ).toBeVisible();
});
