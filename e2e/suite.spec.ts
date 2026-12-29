import { test, expect } from "@playwright/test";
test("Public Suite, collapsed management, illustrated practice and PDF", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "ChessClue Suite" }),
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
  await expect(demo.locator("h3")).toHaveText("1 von 3 Punkten");
  await click("Noch einmal spielen");
  await expect(demo.getByText("Erste Karte ziehen")).toBeVisible();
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
