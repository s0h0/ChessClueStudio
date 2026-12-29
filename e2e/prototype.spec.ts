import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { samples } from "../src/samples";
import { parse } from "../src/model";

const count = parse(
  JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
).cards.length;
test("reload fetches changed master without a vault", async ({ page }) => {
  const demo = samples();
  let legacy = 0;
  page.on("request", (r) => {
    if (/prototype.json|\.vault/.test(r.url())) legacy++;
  });
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: demo }));
  await page.goto("/#studio");
  await expect(page.locator("article")).toHaveCount(demo.cards.length);
  demo.cards.pop();
  await page.reload();
  await expect(page.locator("article")).toHaveCount(demo.cards.length);
  expect(legacy).toBe(0);
});
test("rejects malformed master", async ({ page }) => {
  await page.route("**/ChessClueMaster.json", (r) =>
    r.fulfill({ json: { cards: [] } }),
  );
  await page.goto("/#studio");
  await expect(page.getByText(/konnte nicht geladen/)).toBeVisible();
  await expect(page.locator("article")).toHaveCount(11);
});
test.describe("public Studio startup", () => {
  for (const route of ["suite", "design", "modern"]) {
    test("full public collection on " + route, async ({ page }) => {
      await page.addInitScript(() =>
        localStorage.setItem("chessclue-v1", "indexeddb-v1"),
      );
      let downloads = 0;
      await page.route("**/ChessClueMaster.json", (route) => {
        downloads++;
        return route.continue();
      });
      await page.goto("/#" + route);
      await expect.poll(() => downloads).toBe(1);
      if (route === "suite") {
        await expect(page.locator(".trail-go")).toBeVisible();
        await page.locator(".trail-go").click();
        await expect(page.locator(".lesson")).toBeVisible();
        await page.goto("/#design");
      }
      await expect(
        page.getByLabel("Preview card").locator("option"),
      ).toHaveCount(count, { timeout: 20000 });
      await expect(page).toHaveURL(
        new RegExp("#" + (route === "suite" ? "design" : route) + "$"),
      );
      await expect(page.locator('input[type="password"]')).toHaveCount(0);
      expect(downloads).toBe(1);
      expect(
        await page.evaluate(() => localStorage.getItem("chessclue-v1")),
      ).toBe("indexeddb-v1");
    });
  }
  test("opens automatically on reload and respects Lock", async ({ page }) => {
    await page.route("**/ChessClueMaster.json", (route) => route.continue());
    await page.goto("/#studio");
    const cards = page.locator("article");
    await expect(cards).toHaveCount(count, { timeout: 20000 });
    await page.getByLabel("Lock", { exact: true }).click();
    await expect(page.getByText("ChessClueMaster.json öffnen")).toBeVisible();
    await expect(cards).toHaveCount(0);
    await page.reload();
    await expect(cards).toHaveCount(count, { timeout: 20000 });
  });
  test("public master steps through all cards in design view", async ({
    page,
  }) => {
    await page.route("**/ChessClueMaster.json", (route) => route.continue());
    await page.goto("/#studio");
    await expect(page.locator("article")).toHaveCount(count, {
      timeout: 20000,
    });
    await page.getByLabel("Content language").selectOption("de");
    await page.locator(".management summary").click();
    await page.locator(".management").getByText("Card design").click();
    const picker = page.getByLabel("Preview card");
    await expect(picker.locator("option")).toHaveCount(count);
    await expect(picker).toHaveValue("M01-mini-rules");
    await page.getByText("Stile vergleichen").click();
    await page.getByRole("button", { name: "Rückseite", exact: true }).click();
    await page
      .getByRole("button", { name: "Vorderseite", exact: true })
      .click();
    await page.getByLabel("Next card").click();
    await expect(picker).toHaveValue("M01-mini-story");
    await page.getByLabel("Next card").click();
    await expect(picker).toHaveValue("M01-mini-001");
    await page.getByLabel("Next card").click();
    await expect(picker).toHaveValue("M01-mini-002");
    await picker.selectOption({ index: count - 1 });
    await page.getByLabel("Next card").click();
    await expect(picker).toHaveValue("M01-mini-rules");
  });
  test("a delayed master cannot replace a new card", async ({ page }) => {
    let resume!: () => void;
    const ready = new Promise<void>((resolve) => {
      resume = resolve;
    });
    await page.route("**/ChessClueMaster.json", async (route) => {
      await ready;
      await route.continue();
    });
    await page.goto("/#studio");
    await page.getByText("New card", { exact: true }).click();
    await page.locator(".management:not([open]) summary").click();
    await page.locator("nav").getByText("Workspace").click();
    resume();
    await expect(page.getByText("ChessClueMaster.json öffnen")).toBeVisible();
    await expect(
      page.getByText("Unsaved changes · Save in Workspace"),
    ).toBeVisible();
  });
});
test("failed collection shows retry across Studio tabs", async ({ page }) => {
  await page.route("**/ChessClueMaster.json", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/#studio");
  await page.locator(".management summary").click();
  for (const tab of ["Decks", "Curriculum", "Review", "Print Studio"]) {
    await page
      .locator(".management")
      .getByRole("button", { name: tab, exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Erneut versuchen" }),
    ).toBeVisible();
  }
  await page.unroute("**/ChessClueMaster.json");
  await page.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(page.getByText(/konnte nicht geladen/)).toHaveCount(0);
});
