import { test, expect } from "@playwright/test";
test("Manage the first sale locally and restore a backup", async ({ page }) => {
  await page.goto("/");
  await page.locator(".management summary").click();
  await page.locator(".management [href='#verkaufsplan']").click();
  await expect(
    page.getByRole("heading", { name: "Erster Verkauf" }),
  ).toBeVisible();
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(page.locator(".sale-task")).toHaveCount(13);
  await page.getByRole("button", { name: "Aufgabe hinzufügen" }).click();
  await page.getByLabel("Titel").fill("  Testauftrag  ");
  await page
    .getByRole("combobox", { name: "Art", exact: true })
    .selectOption("Feature");
  await page.getByText("Speichern", { exact: true }).click();
  await page.getByLabel("Status für Testauftrag").selectOption("Blockiert");
  await page.reload();
  await page.getByRole("button", { name: "Blockiert", exact: true }).click();
  await expect(page.locator(".sale-task")).toHaveCount(1);
  await expect(page.getByLabel("Status für Testauftrag")).toHaveValue(
    "Blockiert",
  );
  await page.getByLabel("Bearbeiten · Testauftrag").click();
  await page.getByLabel("Notizen").fill("Beleg prüfen");
  await page.getByText("Speichern", { exact: true }).click();
  await expect(page.getByText("Beleg prüfen")).toBeVisible();
  await expect(
    page.evaluate(() => document.documentElement.scrollWidth),
  ).resolves.toBeLessThanOrEqual(320);
  await page
    .getByLabel("Plan importieren")
    .setInputFiles({
      name: "broken.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await expect(page.getByRole("alert")).toBeInViewport();
  await expect(page.locator(".sale-task")).toHaveCount(14);
  const download = page.waitForEvent("download");
  await page.getByText("Plan exportieren").click();
  const file = await (await download).path();
  await page.getByLabel("Bearbeiten · Testauftrag").click();
  page.on("dialog", (d) => d.accept());
  await page.getByText("Löschen", { exact: true }).click();
  await expect(page.locator(".sale-task")).toHaveCount(13);
  await page.getByLabel("Plan importieren").setInputFiles(file);
  await expect(page.locator(".sale-task")).toHaveCount(14);
  await page.getByRole("button", { name: "Blockiert", exact: true }).click();
  await page.getByLabel("Status für Testauftrag").selectOption("Erledigt");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await expect(
    page.getByRole("button", { name: "Blockiert", exact: true }),
  ).toBeFocused();
});
