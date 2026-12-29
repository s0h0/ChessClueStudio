import { test, expect } from "@playwright/test";

test("Card Game catalogue, examples, rules and learning map", async ({
  page,
}) => {
  await page.goto("/#kaufen");
  await page.getByText("Card Game entdecken").click();
  await expect(page).toHaveURL(/#kartenspiele$/);
  const game = page.locator(".card-game");
  await expect(game.locator(".cg-decks h3")).toHaveText([
    "Card Game Basics",
    "Card Game Advanced",
  ]);
  await expect(game.locator(".cg-gallery .deck-product")).toBeVisible();
  await game.getByLabel("Nächstes Produktbild").click();
  await expect(game.locator(".cg-gallery img")).toHaveAttribute(
    "alt",
    /Lernkarten/,
  );
  await game.getByLabel("Nächstes Produktbild").click();
  await expect
    .poll(() =>
      game
        .locator(".cg-gallery img")
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(game.locator(".cg-gallery img")).toHaveAttribute(
    "alt",
    /Advanced/,
  );
  await game.getByText("Ausprobieren", { exact: true }).click();
  await game.getByText("Erste Karte ziehen").click();
  await game
    .getByText("d4", { exact: true })
    .filter({ visible: true })
    .last()
    .click();
  await game.getByText("Karte umdrehen").click();
  await expect(game.locator("#proberunde h3")).toContainText("Richtig");
  await game.getByText("Advanced · Matt finden").click();
  const square = (s: string) => game.locator('[data-square="' + s + '"]');
  await square("g3").press("Enter");
  await square("g4").press("Enter");
  await expect(game.getByRole("status")).toContainText("Noch kein Matt");
  await square("g3").click();
  await square("g7").click();
  await expect(game.getByRole("status")).toContainText("Dxg7#");
  await expect(game.getByText("Erneut versuchen")).toBeFocused();
  await game.getByText("Erneut versuchen").click();
  await expect(game.locator(".cg-mate [tabindex='0']")).toBeFocused();
  await game.getByText("Lösung zeigen").click();
  await expect(game.getByRole("status")).toContainText("d4");
  await game.getByText("Spielregeln", { exact: true }).click();
  await expect(game.locator(".cg-rules p")).toContainText(
    "Ein Deck reicht für alle.",
  );
  await game.getByText("Weiter", { exact: true }).click();
  await expect(game.locator(".cg-rules p")).toContainText("Reihum");
  await game.getByText("Alle Lernziele", { exact: true }).click();
  await expect(game.locator(".cg-map h3")).toHaveCount(9);
  for (const width of [320, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});

test("Basics tiles open a standalone set catalogue", async ({ page }) => {
  for (const [path, tile] of [
    ["#kaufen", ".shop-featured"],
    ["#kartenspiele", ".cg-decks > div:first-child"],
    ["#kartenspiele", ".cg-gallery"],
  ]) {
    await page.goto("/" + path);
    if (tile === ".cg-gallery")
      await page.getByLabel("Nächstes Produktbild").click();
    const image = page.locator(tile + " img");
    await image.scrollIntoViewIfNeeded();
    const box = (await image.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page).toHaveURL(/#kartenspiele\/basics$/);
    await expect(page.locator(".sets-grid h3")).toHaveCount(10);
    await expect(
      page.locator(".cg-rules,#proberunde,.cg-mate,.cg-map,#kaufen"),
    ).toHaveCount(0);
    await page.locator(".sets-grid summary").first().press("Enter");
    await expect(
      page.getByText("Hell und dunkel", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: "Card Game", exact: true })
      .last()
      .click();
    await expect(page).toHaveURL(/#kartenspiele$/);
  }
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/#kartenspiele/basics");
  await page.reload();
  await expect(page.locator(".sets-grid section")).toHaveCount(10);
  await expect(page.getByText(/Jedes Deck ist einzeln spielbar/)).toBeVisible();
  await expect(
    page.locator(".sets-info b", { hasText: "Einstieg" }),
  ).toHaveCount(10);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test("Ten individual product designs and the collection with action cards", async ({
  page,
}) => {
  await page.goto("/#kartenspiele");
  await page.locator(".cg-nav a").click();
  const products = page.locator(".sets-grid .deck-product");
  await expect(products).toHaveCount(10);
  await expect(products).toContainText([
    "Schachbrett",
    "Figuren",
    "Zugregeln",
    "Königsschutz",
    "Verteidigung",
    "Taktik",
    "Schachmatt",
    "Eröffnung",
    "Endspiel",
    "Strategie",
  ]);
  expect(
    new Set(
      await products.evaluateAll((nodes) =>
        nodes.map((n) => n.getAttribute("aria-label")),
      ),
    ).size,
  ).toBe(10);
  await expect(page.locator(".sets-package")).toContainText(
    "470 Karten im Studio",
  );
  await page.getByText("Die fünf Aktionsarten").click();
  await expect(page.locator(".sets-package details p")).toHaveCount(5);
  await expect(page.locator(".sets-package details")).toContainText(
    "Herausforderung",
  );
});
