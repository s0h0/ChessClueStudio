import { test, expect } from "@playwright/test";
test("Suite Shop and demo catalogue work without opening management", async ({
  page,
}) => {
  await page.goto("/");
  const menu = page.locator('#sections a[href="#kaufen"]');
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".management")).not.toHaveAttribute("open", "");
  await expect(page.locator("#kaufen article")).toHaveCount(36);
  await page.getByRole("button", { name: "Schule", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Schulset" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Vereinsset" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Verein", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Vereinsset" })).toBeVisible();
  await page.getByRole("button", { name: "Alle", exact: true }).click();
  await page.getByLabel("Kategorie").selectOption({ label: "Digital" });
  await page.getByLabel("Shop durchsuchen").fill("Schullizenz");
  await expect(page.locator("#kaufen article")).toHaveCount(1);
  await page.getByLabel("Shop durchsuchen").fill("xyznothing");
  await expect(page.locator("#kaufen article")).toHaveCount(0);
  await page.getByText("Alles zurücksetzen").click();
  await expect(page.getByLabel("Shop durchsuchen")).toBeFocused();
  await expect(page.locator("#kaufen article")).toHaveCount(36);
  await page.locator("#kaufen summary").first().press("Enter");
  await expect(page.locator("#kaufen details[open]")).toContainText("Springer");
  await page.getByText("Zwei Karten ausprobieren").click();
  await expect(page.locator("#proberunde")).toBeVisible();
});
test("Mobile Suite and standalone demo shop", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 730 });
  await page.goto("/");
  await page.locator('.destinations [href="#kaufen"]').click();
  for (const path of ["/#kaufen", "/spiel/#kaufen"]) {
    await expect(page).toHaveURL(new RegExp(path + "$"));
    await expect(page.locator("#kaufen")).toContainText(
      "Bestellungen sind derzeit nicht möglich",
    );
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(320);
    if (path === "/#kaufen") await page.goto("/spiel/#kaufen");
  }
});
