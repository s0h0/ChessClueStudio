import { test, expect } from "@playwright/test";
import { pool, sets } from "../src/pool/catalogue";
import { progressKey } from "../src/learning/mastery";
import { example } from "../src/pool/engine";
test("mobile discovery across response types", async ({ page }, info) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/spiel/#spielen");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  for (const f of [...new Set(pool.map((e) => e.format))]) {
    await button("Entdeckerrunde").click();
    await page.getByLabel("Thema", { exact: true }).selectOption(f);
    await button("Runde starten").click();
    const q = page.locator(".pool-question");
    await expect(q).toHaveAttribute("data-format", f);
    await expect(q.locator(".right, .wrong")).toHaveCount(0);
    const id = await q.getAttribute("data-id");
    const e = pool.find((e) => e.family === id)!;
    const answer = example(e);
    if (f === "memory") {
      await button("Ich bin bereit").click();
      await q.locator('[data-response="' + answer[0] + '"]').click();
    }
    if (f === "count") {
      await q.getByRole("spinbutton").fill(answer);
      await button("Prüfen").click();
    } else if (["status", "fact"].includes(f))
      await q.locator('[data-response="' + answer + '"]').click();
    else {
      for (const s of answer.split(" ").filter((x) => x.length === 2))
        await q.locator('[data-square="' + s + '"]').click();
      if (sets.includes(f) || f === "unicorn") await button("Prüfen").click();
    }
    await expect(q.locator(".pool-result strong")).toHaveText("Richtig!");
    await expect(
      q.locator(".pool-result .answer-token.right").first(),
    ).toHaveCSS("color", "rgb(8, 99, 62)");
    await expect(q.locator("h2 .card-term.right")).toHaveCount(0);
    if (f === "locate")
      await expect(
        q.locator(".pool-result .answer-token.right").first(),
      ).toHaveText(answer);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    if (f === "fork")
      await page.screenshot({
        path: info.outputPath("fork.png"),
        fullPage: true,
      });
    await page
      .locator(".pool-panel")
      .getByRole("button", { name: /Schließen/ })
      .first()
      .click();
  }
});
test("English free practice is isolated from Academy evidence", async ({
  page,
}) => {
  await page.goto("/spiel/#train");
  await page.getByLabel("Sprache / Language").selectOption("en");
  await page.getByText("Free practice · All topics").click();
  await page.getByLabel("Topic", { exact: true }).selectOption("fact");
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    progressKey,
  );
  await page.getByText("Start round", { exact: true }).click();
  await page.locator("[data-response]").first().click();
  await expect(page.locator(".pool-result")).toContainText("Source");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), progressKey),
  ).toBe(before);
});
test("all ten combinations wait for both clicks and every defence", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.goto("/spiel/#spielen");
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await btn("Entdeckerrunde").click();
  await page.getByLabel("Thema", { exact: true }).selectOption("two");
  await page.getByLabel("Aufgaben", { exact: true }).selectOption("10");
  await btn("Runde starten").click();
  let multiple = false;
  for (let i = 0; i < 10; i++) {
    const q = page.locator(".pool-question");
    const awaitId = await q.getAttribute("data-id");
    const e = pool.find((e) => e.family === awaitId)!;
    const answer = example(e).split(" ");
    if (answer.length > 4) multiple = true;
    for (const s of answer)
      await q.locator('[data-square="' + s + '"]').click({ timeout: 5000 });
    await expect(q.locator(".pool-result strong")).toHaveText("Richtig!");
    await btn(i === 9 ? "Ergebnis" : "Weiter").click();
  }
  expect(multiple).toBe(true);
});
test("missed discovery card survives reload and repeats until corrected without points", async ({
  page,
}) => {
  await page.goto("/#spielen");
  await page.getByRole("button", { name: "Entdeckerrunde" }).click();
  await page.getByLabel("Thema", { exact: true }).selectOption("fact");
  await page.getByRole("button", { name: "Runde starten" }).click();
  const q = page.locator(".pool-question");
  const id = await q.getAttribute("data-id");
  const task = pool.find((e) => e.family === id)!;
  const right = example(task);
  const wrong = task.card.options.find((o) => o.id !== right)!.id;
  const select = (v: string) =>
    q.locator('[data-response="' + v + '"]').click();
  await select(wrong);
  await page.reload();
  await page.locator('#sections a[href="#learn"]').click();
  await page.getByRole("button", { name: /Fehler üben · 1/ }).click();
  await expect(q).toHaveAttribute("data-id", id!);
  await select(wrong);
  await page.getByRole("button", { name: "Weiter", exact: true }).click();
  await expect(q).toHaveAttribute("data-id", id!);
  await select(right);
  await page.getByRole("button", { name: "Ergebnis", exact: true }).click();
  await expect(
    page.getByText("Alle Fehler dieser Runde gelöst!"),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Fehler üben · 0/ }),
  ).toBeDisabled();
  await expect(page.locator(".training-grid > *")).toHaveCount(5);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), progressKey),
  ).toBeNull();
});
