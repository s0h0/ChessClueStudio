import { test, expect } from "@playwright/test";
import { samples } from "../src/samples";
test("card feedback follows card and language and clears on lock", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await page.route("**/ChessClueMaster.json", (route) =>
    route.fulfill({ json: samples() }),
  );
  await page.goto("/#modern");
  const box = page.getByRole("group", { name: "Karte bewerten" });
  const up = box.getByRole("button", { name: "Daumen hoch" });
  const down = box.getByRole("button", { name: "Daumen runter" });
  await up.click();
  await expect(up).toHaveAttribute("aria-pressed", "true");
  await down.click();
  await expect(up).toHaveAttribute("aria-pressed", "false");
  await expect(down).toHaveAttribute("aria-pressed", "true");
  await down.click();
  await expect(down).toHaveAttribute("aria-pressed", "false");
  await box.getByRole("button", { name: "Kommentar" }).click();
  await expect(box.getByRole("textbox")).toBeFocused();
  await box.getByRole("textbox").fill("Die Markierung ist schwer zu sehen.");
  await box.getByText("Feedback kopieren").click();
  await expect(box.locator("textarea[readonly]")).toHaveValue(
    /^CC-001 · DE\nDie Markierung/,
  );
  await down.click();
  await box.screenshot({ path: info.outputPath("feedback.png") });
  expect(await box.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  await page.getByLabel("Next card").click();
  await expect(down).toHaveAttribute("aria-pressed", "false");
  await page.getByLabel("Previous card").click();
  await expect(down).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Content language").selectOption("en");
  await expect(
    page.getByRole("button", { name: "Thumbs down" }),
  ).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "Markierung",
  );
  await page.getByLabel("Lock", { exact: true }).click();
  await page.getByText("Load samples", { exact: true }).click();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.locator(".management summary").click();
  await page.locator("nav").getByText("Card design").click();
  await page.getByLabel("Content language").selectOption("de");
  await box.getByRole("button", { name: "Kommentar" }).click();
  await expect(box.getByRole("textbox")).toHaveValue("");
  await expect(down).toHaveAttribute("aria-pressed", "false");
});
test("Academy only offers feedback on reveal and does not change progress", async ({
  page,
}) => {
  await page.goto("/spiel/#learn");
  await page.getByLabel("Sprache / Language").selectOption("en");
  await page.locator("[data-mission]").first().click();
  const box = page.getByRole("group", { name: "Rate card" });
  await box.getByRole("button", { name: "Thumbs up" }).click();
  await page.getByText("Next", { exact: true }).click();
  await expect(box).toHaveCount(0);
  await page.locator('[data-square="a8"]').click();
  const saved = await page.evaluate(() => JSON.stringify(localStorage));
  await box.getByRole("button", { name: "Comment" }).click();
  await box.getByRole("textbox").fill("Synthetic comment");
  await box.getByText("Clear", { exact: true }).click();
  await expect(box.getByRole("textbox")).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(saved);
});
test("quiz and trial have separate feedback and explicit copy", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (s: string) => {
          document.body.dataset.clip = s;
        },
      },
    }),
  );
  await page.goto("/spiel/#probieren");
  await page
    .locator("#probieren")
    .getByRole("button", { name: "Daumen hoch" })
    .click();
  await page.getByRole("link", { name: "Mehrspieler", exact: true }).click();
  await page.getByText("Einzelspieler", { exact: true }).click();
  const arena = page.locator("#spielen");
  await arena.locator('[aria-label^="a1 "]').click();
  const up = arena.getByRole("button", { name: "Daumen hoch" });
  await expect(up).toHaveAttribute("aria-pressed", "false");
  await up.click();
  await expect(page.locator("body")).not.toHaveAttribute("data-clip");
  await arena.getByText("Feedback kopieren").click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-clip",
    /^quiz\.0\.[01] · DE\nDaumen hoch$/,
  );
});
test("Academy reset erases only Academy notes, not trial feedback", async ({
  page,
}) => {
  await page.goto("/spiel/#probieren");
  const trial = page.locator("#probieren");
  const up = trial.getByRole("button", { name: "Daumen hoch" });
  await up.click();
  await trial.getByRole("button", { name: "Kommentar" }).click();
  await trial.getByRole("textbox").fill("Probe");
  await page.getByRole("link", { name: "Lernen", exact: true }).click();
  await page.locator("[data-mission]").first().click();
  const down = page.getByRole("button", { name: "Daumen runter" });
  await down.click();
  await page.getByRole("button", { name: /zur Übersicht/ }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Fortschritt zurücksetzen").click();
  await page.locator("[data-mission]").first().click();
  await expect(down).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("link", { name: "Mehrspieler", exact: true }).click();
  await page.getByRole("link", { name: "Probekarten" }).click();
  await expect(up).toHaveAttribute("aria-pressed", "true");
  await trial.getByRole("button", { name: "Kommentar" }).click();
  await expect(trial.getByRole("textbox")).toHaveValue("Probe");
});
