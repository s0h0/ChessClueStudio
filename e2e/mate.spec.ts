import { test, expect } from "@playwright/test";
import { puzzles } from "../src/learning/decks";
for (const width of [320, 390])
  test("Clue and mate on " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/");
    await page.locator(".clueWelcome a").click();
    await expect(page.locator(".lesson")).toBeVisible();
    await page.getByText("Weiter", { exact: true }).click();
    await page.locator('[data-square="b8"]').click();
    await page.getByText("Noch einmal üben").click();
    await page.getByRole("button", { name: /zur Übersicht/ }).click();
    await page.getByText("Heute überspringen").click();
    await page.getByText("Bewegung reduzieren").click();
    await page.reload();
    await expect(page.getByText("Tagesaufgabe")).toHaveCount(0);
    await expect(page.locator(".academy")).toHaveClass(/still/);
    await expect(page.getByText("Noch einmal trainieren")).toBeVisible();
    await page.getByText("Matt & Diagramme").click();
    await page.getByText("Brett drehen").click();
    await page.locator(".lab button").filter({ hasText: /^e5$/ }).focus();
    await expect(
      page.locator('.lab [data-role="candidate"][data-from="e5"]'),
    ).toHaveCount(1);
    await page.getByText("Matt in 2", { exact: true }).click();
    await page.getByText("Hinweis 0/2").click();
    await page.getByText("Hinweis 1/2").click();
    await expect(page.locator('.lab [data-role="solution"]')).toHaveCount(0);
    for (const i of [0, 2])
      for (const s of puzzles[20].solution[i].match(/../g)!)
        await page.locator('[data-square="' + s + '"]').click();
    await expect(page.getByText("Schachmatt!")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
test("diagram descriptions change with perspective and stay hidden before reveal", async ({
  page,
}) => {
  await page.goto("/#train");
  await page.getByText("Matt & Diagramme").click();
  await page.getByText("Nächste Karte").click();
  await expect(page.locator(".marksText")).toContainText(
    "Springer · d4 nach f5",
  );
  await page.getByText("Brett drehen").click();
  await expect(page.locator(".marksText")).toContainText(
    "Springer · d4 nach f5",
  );
  await page.getByText("Matt in 1", { exact: true }).click();
  await expect(page.locator(".marksText")).toHaveCount(0);
  await page.locator('[data-square="g3"]').click();
  await expect(page.locator(".labgrid")).toContainText("Auswahl · g3");
  await page.getByText("Auflösen", { exact: true }).click();
  await expect(page.locator(".marksText")).toContainText("g3 nach g7");
});
test("keyboard and print preview agree for all diagram examples", async ({
  page,
}) => {
  await page.goto("/#learn");
  await page.getByText("Matt & Diagramme").click();
  const lab = page.locator(".lab");
  for (let i = 0; i < 5; i++) {
    for (const black of [false, true]) {
      if (black) await lab.getByText("Brett drehen").click();
      const board = lab.locator("svg.demo");
      const top = board.locator(
        '[data-square="' + (black ? "h1" : "a8") + '"]',
      );
      await top.focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      await expect(lab.locator("[aria-atomic=true]")).toContainText(
        black ? "g1" : "b8",
      );
      const preview = lab
        .locator("details")
        .filter({ has: page.locator("summary", { hasText: "Druckvorschau" }) });
      if ((await preview.getAttribute("open")) === null)
        await preview.locator("summary").click();
      const marks = await preview
        .locator('[data-role][data-stage="4"]')
        .evaluateAll((nodes) =>
          nodes.map((el) => [
            el.getAttribute("data-from"),
            el.getAttribute("data-to"),
            el.getAttribute("data-role"),
          ]),
        );
      expect(marks.length).toBeGreaterThan(0);
      expect(
        await board
          .locator('[data-role][data-stage="4"]')
          .evaluateAll((nodes) =>
            nodes.map((el) => [
              el.getAttribute("data-from"),
              el.getAttribute("data-to"),
              el.getAttribute("data-role"),
            ]),
          ),
      ).toEqual(marks);
    }
    await lab.getByText("Nächste Karte").click();
  }
});
test("append both Lichess decks once and validate each print batch", async ({
  page,
}) => {
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  const nav = page.locator("nav");
  await nav.getByText("Workspace").click();
  await page.getByText("Add Mate · Lichess CC0").click();
  await expect(page.locator("article")).toHaveCount(20);
  await expect(page.getByRole("status")).toContainText(
    "40 Lichess cards added",
  );
  await nav.getByText("Workspace").click();
  await page.getByText("Add Mate · Lichess CC0").click();
  await expect(page.getByRole("status")).toContainText("0 Lichess cards added");
  await nav.getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  for (const n of [1, 2]) {
    await page.getByRole("combobox", { name: "Deck" }).selectOption("mate" + n);
    await page.getByText("Validate batch").click();
    await expect(
      page.getByRole("region", { name: "Validation report" }),
    ).toContainText("20 cards · 0 export issues");
  }
});
