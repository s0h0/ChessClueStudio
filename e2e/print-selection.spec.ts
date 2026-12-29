import { test, expect } from "@playwright/test";

test("Print Studio combines selected mini-decks with one shared insert", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await page.goto("/#studio");
  await expect(page.locator("article").first()).toBeVisible({ timeout: 45000 });
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  await page.getByText("Select all decks").click();
  const exportPdf = page.getByText("Export PDF proof");
  await expect(exportPdf).toBeDisabled();
  await page.getByLabel("Approved only").uncheck();
  await expect(page.getByText(/431 matching cards/)).toBeVisible();
  await page.getByText("Validate batch").click();
  const report = page.getByRole("region", { name: "Validation report" });
  await expect(report).toContainText("431 cards · 0 export issues", {
    timeout: 30000,
  });
  await page.getByText("Clear decks").click();
  await expect(report).toHaveCount(0);
  await expect(exportPdf).toBeDisabled();
  const boxes = page.locator(".print-decks input");
  await boxes.nth(1).check();
  await boxes.first().check();
  await expect(page.locator(".preview [data-format=A6]")).toHaveCount(2);
  await page.screenshot({ path: info.outputPath("selection.png") });
  const file = page.waitForEvent("download", { timeout: 60000 });
  await exportPdf.click();
  await (await file).saveAs(info.outputPath("combined.pdf"));
});

test("Multiple decks returns to the original single deck", async ({ page }) => {
  await page.goto("/#studio");
  await expect(page.locator("article").first()).toBeVisible({ timeout: 45000 });
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  const deck = page.getByRole("combobox", { name: "Deck", exact: true });
  await deck.selectOption("mini-03");
  const multiple = page.getByLabel("Multiple decks");
  await multiple.check();
  await expect(page.locator(".print-decks input").nth(2)).toBeChecked();
  await multiple.uncheck();
  await expect(deck).toHaveValue("mini-03");
});
