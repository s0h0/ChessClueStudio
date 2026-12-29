import { writeFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { missions } from "../src/learning/catalogue";
import { progressKey, record, tasks } from "../src/learning/mastery";

const sizes = [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1280, 800],
];
const states = [
  "suite",
  "return",
  "menu",
  "learn",
  "task",
  "hint",
  "result",
  "online",
  "studio",
  "shop",
];
test.use({
  locale: "de-DE",
  timezoneId: "UTC",
  reducedMotion: "reduce",
  deviceScaleFactor: 1,
});
for (const [width, height] of sizes) {
  test.describe(width + "px", () => {
    test.use({ viewport: { width, height } });
    for (const state of states)
      test(state, async ({ page, browserName }, info) => {
        const date = new Date("2026-01-15T12:00:00Z");
        await page.clock.setFixedTime(date);
        if (state === "return") {
          const attempt = {
            ...record(tasks(missions[0])[0], "example", true, false, 0),
            time: date.getTime(),
          };
          await page.addInitScript(
            ([k, v]) => localStorage.setItem(k, v),
            [progressKey, JSON.stringify([attempt])],
          );
        }
        const lesson = ["task", "hint", "result"].includes(state);
        const route = lesson
          ? "learn"
          : ((
              {
                online: "spielen",
                shop: "kaufen",
                studio: "studio",
                learn: "learn",
              } as Record<string, string>
            )[state] ?? "suite");
        await page.goto("/#" + route);
        const mission = page.locator("[data-mission]").first();
        if (route === "learn") await expect(mission).toBeVisible();
        if (lesson) {
          await mission.click();
          await page.getByText("Weiter", { exact: true }).click();
          const hint = page.getByTitle("Tipp", { exact: true });
          await expect(hint).toBeVisible();
          if (state === "hint") await hint.click();
          if (state === "result") {
            await page.locator('[data-square="b8"]').click();
            await expect(page.locator(".again")).toBeVisible();
          }
        }
        if (state === "menu" && (await page.locator(".menu").isVisible()))
          await page.locator(".menu").click();
        if (state === "menu")
          await expect(page.locator("#sections")).toBeVisible();
        if (state === "return")
          await expect(page.getByText(/Lernpfad fortsetzen/).first()).toBeVisible();
        if (state === "online")
          await expect(
            page.getByRole("button", { name: "An einem Gerät" }),
          ).toBeVisible();
        if (state === "studio")
          await expect(page.getByLabel("Search cards")).toBeVisible();
        if (state === "shop")
          await expect(page.locator("#kaufen article").first()).toBeVisible();
        if (route === "suite")
          await expect(page.locator(".clueWelcome")).toBeVisible();
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            Array.from(document.images, (i) => i.decode().catch(() => {})),
          );
        });
        expect
          .soft(await page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width);
        if (browserName !== "chromium") return;
        const { violations } = await new AxeBuilder({ page }).analyze();
        const critical = violations.filter((v) => v.impact === "critical");
        if (violations.length)
          writeFileSync(
            info.outputPath("axe.json"),
            JSON.stringify(violations, null, 2),
          );
        expect
          .soft(critical.map((v) => [v.id, v.nodes.map((n) => n.target)]))
          .toEqual([]);
        await expect(page).toHaveScreenshot(state + "-" + width + ".png", {
          maxDiffPixelRatio: 0.005,
          animations: "disabled",
          caret: "hide",
        });
      });
  });
}
test("keyboard access to primary actions and responsive menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const trigger = page.locator(".menu");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(page.locator(".suite-home")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator('#sections [href="#learn"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-mission]").first()).toBeVisible();
});
