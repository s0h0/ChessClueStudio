import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { parse } from "../src/model";

test("validate both languages of every public print edition", async ({
  page,
}) => {
  const project = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  await page.goto("/#studio");
  await expect(page.locator("article")).toHaveCount(300);
  await expect(
    page.locator("article b").filter({ hasText: /\[[a-z]+\|/ }),
  ).toHaveCount(0);
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  for (const { id } of project.decks) {
    const count = project.cards.filter((c) =>
      c.editions.some((e) => e.deck === id),
    ).length;
    if (!count) continue;
    await page.getByRole("combobox", { name: "Deck" }).selectOption(id);
    await page.getByText("Validate batch").click();
    const report = page.getByRole("region", { name: "Validation report" });
    await expect(report).toContainText(count + " cards ·");
    const failures = await report
      .locator("li")
      .filter({
        hasText:
          /Overflow|Cannot render|DE\/EN|Invalid role span|Missing text|Answer style|chess terminology/,
      })
      .allTextContents();
    expect.soft(failures, id).toEqual([]);
  }
});
test("German print selection also reports English overflow", async ({
  page,
}) => {
  const project = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const card = project.cards[0];
  card.question.en = "Overflow ".repeat(250);
  project.cards = [card];
  await page.route("**/ChessClueMaster.json", (route) =>
    route.fulfill({ json: project }),
  );
  await page.goto("/#studio");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("Content language").selectOption("de");
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  await page
    .getByRole("combobox", { name: "Deck" })
    .selectOption(card.editions[0].deck);
  await page.getByText("Validate batch").click();
  await expect(
    page.getByRole("region", { name: "Validation report" }),
  ).toContainText("Overflow · en · front");
});
