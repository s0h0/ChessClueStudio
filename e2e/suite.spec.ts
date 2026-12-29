import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("Public Suite, collapsed management, illustrated practice and PDF", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Dein Lernpfad" }),
  ).toBeVisible();
  await expect(page.locator(".management button").first()).toBeHidden();
  await expect(page.locator(".suite-admin a").first()).toBeHidden();
  await page.locator(".management summary").click();
  await page.locator(".management button").first().click();
  await expect(page.getByLabel("Search cards")).toBeVisible();
  await page.goto("/");
  await page.reload();
  await expect(page.locator(".management button").first()).toBeHidden();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.locator('.destinations [href="#regeln"]').click();
  await page.goto("/#kaufen");
  await page.getByText("ClueCards · Spielregeln").first().click();
  const pdf = page.waitForEvent("download");
  await page.getByText("Anleitung herunterladen (PDF)").first().click();
  expect((await pdf).suggestedFilename()).toBe("ChessClue-Spielanleitung.pdf");
  await page.getByText("Proberunde am Tisch").click();
  const demo = page.locator("#proberunde");
  const click = (name: string) =>
    demo.getByRole("button", { name, exact: true }).click();
  await click("Erste Karte ziehen");
  await click("d4");
  await click("Karte umdrehen");
  await click("0 Punkte");
  await expect(demo.getByRole("status")).toContainText("Glühbirne");
  await click("1 Punkt");
  await click("Karte 002 ziehen");
  await click("Passen");
  await click("Karte umdrehen");
  await click("0 Punkte");
  await click("Zur Auswertung");
  await expect(demo.locator("h3")).toHaveText("1 von 2 Punkten");
  await click("Noch einmal spielen");
  await click("Erste Karte ziehen");
  for (const [answer, next] of [
    ["d4", "Karte 002 ziehen"],
    ["Springer", "Zur Auswertung"],
  ]) {
    await click(answer);
    await click("Karte umdrehen");
    await click("2 Punkte");
    await expect(demo.getByRole("status")).toContainText("1 Punkt");
    await click("1 Punkt");
    await click(next);
  }
  await expect(demo.locator("h3")).toHaveText("2 von 2 Punkten");
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("Card Studio returns from design to catalogue via Suite", async ({
  page,
}) => {
  await page.goto("/#modern");
  await expect(page.locator(".modern-pair")).toBeVisible();
  await page.locator(".suite-home").click();
  await page.locator(".suite-admin summary").click();
  await page.locator(".suite-admin [href='#studio']").click();
  await expect(page.getByLabel("Search cards")).toBeVisible();
});
test("Suite and Lernen share the current lesson and all three actions", async ({
  page,
}) => {
  await page.goto("/#suite");
  const map = page.locator(".trail-map");
  await expect(map.locator("button")).toHaveCount(9);
  await expect(map.locator("button:disabled")).toHaveCount(8);
  await expect(map.locator("[aria-current=step]")).toContainText(
    "Das Brett erkunden",
  );
  await expect(map.locator("[aria-current=step]")).toHaveAccessibleName(
    /1\s*Das Brett erkunden/,
  );
  const audit = await new AxeBuilder({ page })
    .withRules(["label-content-name-mismatch"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.getByText("Freies Quiz", { exact: true }).click();
  await page
    .locator(".pool-panel")
    .getByText(/Schließen/)
    .click();
  await page.locator(".trail-go").click();
  await page.getByText("Weiter", { exact: true }).click();
  await expect(page.locator('[data-square="a8"]')).toBeVisible();
  await page.locator(".suite-home").click();
  await expect(page.locator(".trail-go")).toContainText("Aufgabe 2 / 11");
  await page.goto("/#learn");
  await expect(page.locator(".trail-hero")).toContainText(
    "Möchtest du hier weitermachen?",
  );
  await page.getByText("Lernpfad fortsetzen").click();
  await expect(page.locator('[data-square="a8"]')).toBeVisible();
  await page.locator(".suite-home").click();
  await page.getByText("KI-Coach starten").click();
  await expect(page.locator("iframe.studio-coach")).toBeVisible();
});
