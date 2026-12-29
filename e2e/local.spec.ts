import { test, expect } from "@playwright/test";
import { betaPool, example } from "../src/pool/engine";
test("Pass and play hides cards, scores a tie and rotates the starter", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/spiel/#spielen");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("An einem Gerät");
  await page.setViewportSize({ width: 320, height: 780 });
  await click("Person hinzufügen");
  expect(
    await page
      .locator(".lp-face")
      .evaluateAll((items) =>
        items.every(
          (b) =>
            b.getBoundingClientRect().right <
            b.nextElementSibling!.getBoundingClientRect().left,
        ),
      ),
  ).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: info.outputPath("setup.png") });
  await page.setViewportSize({ width: 360, height: 780 });
  await click("Platz 3 entfernen");
  await page.getByLabel("Rufname 1").fill("leo");
  await expect(
    page.getByRole("button", { name: "Partie starten" }),
  ).toBeDisabled();
  await page.getByLabel("Rufname 1").fill("Kim");
  for (const n of [1, 2])
    await page.getByLabel("Thema " + n).selectOption("Wissen");
  await click("Partie starten");
  for (let i = 0; i < 10; i++) {
    const q = page.locator(".pool-question");
    await expect(q).toHaveCount(0);
    await expect(page.locator(".lp-pass h2")).toHaveText(
      (i % 2 ? "Leo" : "Kim") + " ist dran",
    );
    if (!i) {
      await page.screenshot({ path: info.outputPath("pass.png") });
      page.once("dialog", (d) => d.dismiss());
      await page.locator("header").getByText("Lernen", { exact: true }).click();
      await expect(page.locator(".lp-pass")).toBeVisible();
    }
    await click("Aufgabe zeigen");
    const family = await q.getAttribute("data-id");
    const e = betaPool.find((e) => e.family === family)!;
    await q.locator('[data-response="' + example(e) + '"]').click();
    await expect(q.locator(".pool-result")).toContainText("Richtig!");
    await click(
      i === 9 ? "Endstand" : i % 2 ? "Zwischenstand" : "Gerät weitergeben",
    );
    if (i % 2 && i < 9)
      await click("Weiter zu Runde " + (2 + Math.floor(i / 2)));
  }
  await expect(page.locator(".lp-banner")).toContainText("Geteilter Sieg");
  await expect(page.locator(".lp-table li")).toHaveText([/15 P\./, /15 P\./]);
  await page.screenshot({ path: info.outputPath("end.png") });
  await click("Revanche");
  await expect(page.locator(".lp-pass h2")).toHaveText("Leo ist dran");
});
test("Local team in Studio, narrow screen and keyboard", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/#spielen/lokal");
  await page.getByText("Team", { exact: true }).click();
  await expect(page.locator(".local-play")).toContainText("18 Punkte");
  await page.getByLabel("Kostenlose Tipps").uncheck();
  await page.getByText("Partie starten").click();
  await page.getByText("Aufgabe zeigen").press("Enter");
  await expect(page.locator(".pool-question")).toBeVisible();
  await expect(page.locator(".pool-question").getByText("Tipp")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: info.outputPath("board.png") });
  page.once("dialog", (d) => d.accept());
  await page.getByText("Überspringen · 0 Punkte").click();
  await expect(page.locator(".lp-strip")).toContainText("+0 P.");
});
