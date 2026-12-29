import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

test("Print Studio combines selected mini-decks with two shared inserts", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  const master = JSON.parse(
    readFileSync("public/ChessClueMaster.json", "utf8"),
  );
  const playing = master.cards.filter(
    (card: { kind: string }) => card.kind !== "rules",
  );
  const total = playing.length + 2;
  const firstPair = playing.filter((card: { editions: { deck: string }[] }) =>
    ["mini-01", "mini-02"].includes(card.editions[0].deck),
  );
  await page.goto("/#studio");
  await expect(page.locator("article").first()).toBeVisible({ timeout: 45000 });
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  await page.getByText("Select all decks").click();
  const exportPdf = page.getByText("Export PDF proof");
  await expect(exportPdf).toBeDisabled();
  await page.getByLabel("Approved only").uncheck();
  await expect(page.getByText(total + " matching cards")).toBeVisible();
  await page.getByText("Validate batch").click();
  const report = page.getByRole("region", { name: "Validation report" });
  await expect(report).toContainText(total + " cards · 0 export issues", {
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
  const path = info.outputPath("combined.pdf");
  await (await file).saveAs(path);
  const boxesInPdf = [
    ...readFileSync(path, "latin1").matchAll(
      /\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g,
    ),
  ];
  expect(boxesInPdf).toHaveLength(2 * (firstPair.length + 2));
  for (const [i, [, w, h]] of boxesInPdf.entries()) {
    expect((+w * 25.4) / 72).toBeCloseTo(i < 4 ? 105 : 69, 1);
    expect((+h * 25.4) / 72).toBeCloseTo(i < 4 ? 148 : 94, 1);
  }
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

test("Separate and duplex proofs share the insert and validate per edition", async ({
  page,
}, info) => {
  const project = JSON.parse(
    readFileSync("public/ChessClueMaster.json", "utf8"),
  );
  project.decks = project.decks.slice(0, 2);
  project.cards = project.decks.flatMap(({ id }: { id: string }) =>
    project.cards
      .filter(
        (card: { editions: { deck: string }[] }) =>
          card.editions[0].deck === id,
      )
      .slice(0, 3),
  );
  await page.route("**/ChessClueMaster.json", (r) =>
    r.fulfill({ json: project }),
  );
  await page.goto("/#studio");
  await expect(page.locator("article")).toHaveCount(6);
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  await page.getByText("Select all decks").click();
  await page.getByLabel("Approved only").uncheck();
  await expect(page.getByText(/4 matching cards/)).toBeVisible();
  await expect(page.locator(".print-decks")).toContainText("prints once");
  for (const mode of ["Separate", "A4 duplex"]) {
    await page
      .getByRole("combobox", { name: "Pages", exact: true })
      .selectOption(mode);
    const files = (mode === "Separate" ? ["front", "back"] : ["proof"]).map(
      (suffix) =>
        page.waitForEvent("download", (file) =>
          file.suggestedFilename().endsWith(suffix + ".pdf"),
        ),
    );
    await page.getByText("Export PDF proof").click();
    for (const file of await Promise.all(files)) {
      const path = info.outputPath("mini-" + file.suggestedFilename());
      await file.saveAs(path);
      expect(
        readFileSync(path, "latin1").match(/\/Type \/Page\b/g),
      ).toHaveLength(mode === "Separate" ? 4 : 6);
    }
  }
  project.cards[5].question.de = "Lang ".repeat(120);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(6);
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  await page.getByText("Select all decks").click();
  await page.getByLabel("Approved only").uncheck();
  await page.getByText("Validate batch").click();
  await expect(
    page.getByRole("region", { name: "Validation report" }),
  ).toContainText("[mini-02]");
});
