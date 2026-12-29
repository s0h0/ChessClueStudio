import { test, expect } from "@playwright/test";
test("Suite Shop and demo catalogue work without opening management", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const menu = page.locator('#sections a[href="#kaufen"]');
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".management")).not.toHaveAttribute("open", "");
  await expect(page.locator("#kaufen article")).toHaveCount(7);
  const starter = page.locator("#kaufen article").filter({
    has: page.getByRole("heading", {
      name: "ChessClue Starter Set",
      exact: true,
    }),
  });
  await expect(starter).toContainText("49,95 €");
  await expect(starter).toContainText("252 Karten für 1–8 Spieler ab 5 Jahren");
  const starterImage = starter.getByRole("img");
  await expect(starterImage).toHaveAttribute(
    "alt",
    /geschlossener violetter Karton/,
  );
  await starterImage.evaluate((img: HTMLImageElement) => img.decode());
  expect(
    await starterImage.evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(0);
  await starter.screenshot({
    path: testInfo.outputPath("starter-set-desktop.png"),
  });
  const product = page.getByRole("img", { name: /^ChessClue Lernkarten:/ });
  await expect(product).toBeVisible();
  await expect(product).toHaveAttribute("srcset", /768w, .*1536w/);
  await expect(product).toHaveJSProperty("complete", true);
  expect(
    await product.evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(0);
  await expect(
    page.locator(".shop-product-scene figcaption").first(),
  ).toContainText("Verpackungsentwurf");
  await page.getByRole("button", { name: "Schule", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Schulverwaltung" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Vereinsverwaltung" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Verein", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Vereinsverwaltung" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Alle", exact: true }).click();
  await page.getByLabel("Kategorie").selectOption({ label: "Digital" });
  await page.getByLabel("Shop durchsuchen").fill("Schulverwaltung");
  await expect(page.locator("#kaufen article")).toHaveCount(1);
  await page.getByLabel("Shop durchsuchen").fill("xyznothing");
  await expect(page.locator("#kaufen article")).toHaveCount(0);
  await page.getByText("Alles zurücksetzen").click();
  await expect(page.getByLabel("Shop durchsuchen")).toBeFocused();
  await expect(page.locator("#kaufen article")).toHaveCount(7);
  await page.locator("#kaufen summary").first().press("Enter");
  await expect(page.locator("#kaufen details[open]")).toContainText("Springer");
  await page.getByText("Online-Regeln ausprobieren").click();
  await expect(page.locator("#probieren")).toBeVisible();
});
test("Mobile Suite and standalone demo shop", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 730 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.locator('#sections [href="#kaufen"]').click();
  for (const path of ["/#kaufen", "/spiel/#kaufen"]) {
    await expect(page).toHaveURL(new RegExp(path + "$"));
    await expect(page.locator("#kaufen")).toContainText(
      "Bestellungen sind derzeit nicht möglich",
    );
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(320);
    await expect
      .poll(() =>
        page
          .locator("#kaufen article img")
          .evaluateAll(
            (els) =>
              els.filter((e) => (e as HTMLImageElement).naturalWidth > 0)
                .length,
          ),
      )
      .toBe(7);
    const product = page.getByRole("img", { name: /^ChessClue Lernkarten:/ });
    await expect(product).toBeVisible();
    const images = page.locator("#kaufen article img");
    await expect(images).toHaveCount(7);
    for (const image of await images.all()) {
      expect(
        await image.evaluate(async (img: HTMLImageElement) => {
          await img.decode();
          return img.complete && img.naturalWidth > 0;
        }),
      ).toBe(true);
      await expect(image).toHaveAttribute("srcset", /768w, .*1536w/);
      expect(
        await image.evaluate((img: HTMLImageElement) => img.currentSrc),
      ).toContain(".webp");
      const bounds = await image.boundingBox();
      expect(bounds!.width / bounds!.height).toBeCloseTo(1.5, 1);
    }
    if (path === "/#kaufen")
      await page
        .locator("#kaufen article")
        .filter({
          has: page.getByRole("heading", {
            name: "ChessClue Starter Set",
            exact: true,
          }),
        })
        .screenshot({ path: testInfo.outputPath("starter-set-mobile.png") });
    await expect(page.locator("#kaufen figcaption")).toHaveCount(7);
    await expect(
      page
        .locator("#kaufen figcaption")
        .filter({ hasText: "Beispieloberfläche" }),
    ).toHaveCount(3);
    const box = await product.boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(1.5, 1);
    if (path === "/#kaufen") await page.goto("/spiel/#kaufen");
  }
});

test("Wide desktop selects the right product image for its pixel density", async ({
  browser,
  baseURL,
}) => {
  for (const deviceScaleFactor of [1, 2]) {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor,
    });
    const page = await context.newPage();
    for (const route of ["/#kaufen", "/spiel/#kaufen"]) {
      await page.goto(route);
      const image = page.getByRole("img", { name: /^ChessClue Lernkarten:/ });
      await expect(image).toBeVisible();
      const selected = await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return img.currentSrc;
      });
      expect(selected).toContain(
        deviceScaleFactor === 1
          ? "lernkarten-scene-768-"
          : "lernkarten-scene-1536-",
      );
    }
    await context.close();
  }
});
