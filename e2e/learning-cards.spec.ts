import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { academy, missions } from "../src/learning/catalogue";
import { tasks, progressKey } from "../src/learning/mastery";
import { pool } from "../src/pool/catalogue";
import { example } from "../src/pool/engine";

for (const [width, height, route] of [
  [1280, 800, "/#learn"],
  [768, 1024, "/#learn"],
  [390, 844, "/#learn"],
  [320, 640, "/spiel/#learn"],
] as const) {
  test(`learning game cards ${width}px: board, hints, feedback and keyboard`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    await page.locator("[data-mission]").first().click();
    await page.getByText("Weiter", { exact: true }).click();
    const lesson = page.locator(".lesson");
    const board = lesson.locator(".boardbox");
    const question = lesson.locator("h1");
    await expect(question).toHaveText(tasks(missions[0])[1].question.de);
    const b = (await board.boundingBox())!;
    const q = (await question.boundingBox())!;
    expect(Math.abs(b.width - b.height)).toBeLessThan(1);
    if (width === 1280) expect(b.x + b.width).toBeLessThan(q.x);
    else expect(q.y + q.height).toBeLessThan(b.y);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const hint = page.getByTitle("Tipp", { exact: true });
    expect((await hint.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await hint.click();
    await expect(lesson.locator(".explain")).toBeVisible();
    const square = lesson.locator('[data-square="a8"]');
    await square.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(lesson.locator(".again")).toContainText("Fast!");
    await expect(
      page.getByRole("button", { name: "Weiter", exact: true }),
    ).toBeVisible();
    await page.screenshot({
      path: info.outputPath("feedback.png"),
      fullPage: true,
    });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => ["critical", "serious"].includes(v.impact ?? ""))
        .map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    ).toEqual([]);
    const saved = await page.evaluate(
      (key) => localStorage.getItem(key),
      progressKey,
    );
    await page.reload();
    expect(
      await page.evaluate((key) => localStorage.getItem(key), progressKey),
    ).toBe(saved);
    await page.locator("[data-mission]").first().click();
    await expect(lesson.locator("h1")).toBeVisible();
    const resumedId = await lesson.getAttribute("data-task");
    const resumed = academy.cards.find((c) => c.id === resumedId)!;
    await lesson.locator('[data-square="' + resumed.answer.de + '"]').click();
    await expect(lesson.locator(".explain")).toContainText("Richtig!");
  });
}

test("shared learning cards: comparison boards and text answers on mobile", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/spiel/#train");
  await page.getByLabel("Sprache / Language").selectOption("en");
  for (const format of ["compare", "fact", "detect"]) {
    await page.getByText("Free practice · All topics").click();
    await page.getByLabel("Topic", { exact: true }).selectOption(format);
    await page.getByText("Start round", { exact: true }).click();
    const card = page.locator(".pool-question");
    await expect(card).toHaveAttribute("data-format", format);
    if (format === "compare")
      await expect(card.locator("figure")).toHaveCount(2);
    else if (format === "fact") {
      await card.locator("[data-response]").first().click();
      await expect(card.locator(".pool-result")).toContainText("Source");
    } else {
      const family = await card.getAttribute("data-id");
      const exercise = pool.find((e) => e.family === family)!;
      for (const square of example(exercise).split(" "))
        await card.locator('[data-square="' + square + '"]').click();
      await card.getByRole("button", { name: "Check", exact: true }).click();
      await expect(card.locator('.pool-boards [role="status"]')).toHaveText(
        "Place the white king on a safe square.",
      );
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.screenshot({
      path: info.outputPath(format + ".png"),
      fullPage: true,
    });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => ["critical", "serious"].includes(v.impact ?? ""))
        .map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    ).toEqual([]);
    await page
      .locator(".pool-panel")
      .getByRole("button", { name: /Close/ })
      .first()
      .click();
  }
});
