import { test, expect, type Page } from "@playwright/test";
import { missions } from "../src/learning/catalogue";
import { tasks, progressKey } from "../src/learning/mastery";
const path = "/spiel/#learn";
const mission = (p: Page, i: number) =>
  p.locator('[data-mission="' + missions[i].id + '"]');
async function finish(p: Page, i: number) {
  for (const c of tasks(missions[i])
    .filter((c) => c.learning!.activity !== "checkpoint")
    .concat(
      tasks(missions[i])
        .filter((c) => c.learning!.activity === "checkpoint")
        .slice(0, 5),
    )) {
    await expect(p.locator(".lesson h1")).toHaveText(c.question.en);
    if (c.stage !== "P1") {
      if (c.stage === "P5" && c.learning?.rule === "coordinate") {
        await expect(p.locator(".boardbox title")).toHaveCount(0);
        await expect(p.locator(".respond")).not.toContainText(c.answer.en);
        await expect(
          p.locator('[data-square="' + c.answer.en + '"]'),
        ).not.toHaveAttribute("aria-label", /[a-h][1-8]/);
      }
      await p.locator('[data-square="' + c.answer.en + '"]').click();
      await expect(p.locator(".explain")).toContainText("Well done!");
    }
    await p.getByRole("button", { name: "Next", exact: true }).click();
  }
}
test("mobile Academy, keyboard, feedback, assisted checkpoint and persistence", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const external: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1") && !r.url().startsWith("data:"))
      external.push(new URL(r.url()).hostname);
  });
  await page.goto(path);
  await expect(mission(page, 1)).toBeDisabled();
  await page.screenshot({ path: info.outputPath("map.png"), fullPage: true });
  await mission(page, 0).click();
  await page.getByText("Weiter", { exact: true }).click();
  const field = page.locator('[data-square="a8"]');
  await field.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.locator(".again")).toContainText("Reihe");
  await expect(page.locator(".again .answer-token.wrong")).not.toContainText("Kreis");
  await page.getByText("Weiter", { exact: true }).click();
  await expect(page.locator(".brief small")).toContainText("Neuer Versuch");
  await page.screenshot({ path: info.outputPath("lesson.png") });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.reload();
  await expect(mission(page, 0)).toHaveAttribute("data-state", "progress");
  await mission(page, 0).click();
  await expect(page.locator(".brief small")).toContainText("Neuer Versuch");
  await page.getByRole("button", { name: /zur Übersicht/ }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Fortschritt zurücksetzen").click();
  await expect(mission(page, 0)).toHaveAttribute("data-state", "available");
  await mission(page, 0).click();
  for (const c of tasks(missions[0]).slice(0, 11)) {
    if (c.stage !== "P1") {
      if (c === tasks(missions[0])[6]) {
        await page.getByRole("button", { name: /Tipp 0/ }).click();
        await page.reload();
        await mission(page, 0).click();
        await expect(page.locator(".explain")).toContainText("Übung");
      }
      await page.locator('[data-square="' + c.answer.de + '"]').click();
    }
    await page.getByText("Weiter", { exact: true }).click();
  }
  await page.getByText("Zur Karte").click();
  await expect(mission(page, 1)).toBeDisabled();
  expect(external).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual([
    progressKey,
    "clue.mission.resume.v1",
  ]);
});
test("English path unlocks and persists independently of the quiz", async ({
  page,
}, info) => {
  test.setTimeout(180000);
  await page.goto(path);
  await page.getByLabel("Sprache / Language").selectOption("en");
  await page.screenshot({
    path: info.outputPath("desktop.png"),
    fullPage: true,
  });
  await mission(page, 0).click();
  for (let i = 0; i < 5; i++) {
    await finish(page, i);
    await expect(page.locator(".celebrate h1")).toBeFocused();
    if (i < 4) await page.getByText("Next mission", { exact: true }).click();
  }
  await page.reload();
  await expect(mission(page, 4)).toHaveAttribute("data-state", "complete");
  await page.goto("/spiel/#train");
  await mission(page, 0).click();
  await expect(page.locator(".lesson")).toBeVisible();
  await page.getByText("Card Battle online", { exact: true }).click();
  await expect(page.getByText("Einzelspieler", { exact: true })).toBeVisible();
});
test("quality dashboard handles creation and direct navigation", async ({
  page,
}) => {
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("New card").click();
  await page.locator("nav").getByText("Curriculum").click();
  await page.locator(".qa summary").click();
  await expect(page.locator(".qa")).toContainText("Missing explanation");
  await page.locator(".qa button").first().click();
  await expect(page.getByText("Card editor", { exact: true })).toBeVisible();
});
test("two tabs respect new attempts and reset", async ({ page, context }) => {
  const b = await context.newPage();
  for (const p of [page, b]) {
    await p.goto(path);
    await mission(p, 0).click();
  }
  await page.getByText("Weiter", { exact: true }).click();
  await expect(mission(b, 0)).toHaveAttribute("data-state", "progress");
  await mission(b, 0).click();
  await page.getByRole("button", { name: /zur Übersicht/ }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Fortschritt zurücksetzen").click();
  await expect(mission(b, 0)).toHaveAttribute("data-state", "available");
  await expect(b.locator(".lesson")).toHaveCount(0);
  expect(
    await b.evaluate((k) => localStorage.getItem(k), progressKey),
  ).toBeNull();
});
test("lock and replacement erase all old audit findings", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  for (const lock of [true, false]) {
    await page.goto("/#studio");
    await page.reload();
    await page.locator(".management:not([open]) summary").click();
    await page.getByText("New card").click();
    await page.getByText("Curriculum & difficulty").click();
    await page
      .getByLabel("prerequisites", { exact: true })
      .fill("sentinelDependency");
    if (lock) await page.getByLabel("Lock", { exact: true }).click();
    else {
      await page.locator("nav").getByText("Workspace").click();
      await page.getByText("Load samples", { exact: true }).click();
    }
    await page.locator("nav").getByText("Curriculum").click();
    await page.locator(".qa summary").click();
    await expect(page.locator(".qa")).not.toContainText("sentinelDependency");
    await expect(page.locator(".qa")).toContainText("0 resolved");
  }
});
test("storage failure is visible without promising persistence", async ({
  page,
}) => {
  await page.addInitScript(
    (k) => localStorage.setItem(k, "not JSON"),
    progressKey,
  );
  await page.goto(path);
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    "bleibt in diesem Browser",
  );
});
import { samples } from "../src/samples";
import { reviews } from "../src/model";
import { audit } from "../src/quality/audit";
test("old approvals cannot be re-stamped by reopening", async ({ page }) => {
  const p = samples();
  const c = p.cards[1];
  c.prerequisites = p.cards[0].objective;
  c.checks = [...reviews];
  c.approved = true;
  c.reviewFingerprint = audit(p).fingerprints.get(c.id);
  p.cards[0].explanation.en += " Revised.";
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Workspace").click();
  await page.getByLabel("Import project").setInputFiles({
    name: "synthetic.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(p)),
  });
  await page.locator("nav").getByText("Review").click();
  await page.locator(".thumb").nth(1).click();
  await expect(page.getByText("Clear stale reviews")).toBeVisible();
  await page.getByRole("button", { name: "Reopen", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Approve card", exact: true }),
  ).toBeDisabled();
  for (const name of reviews)
    await expect(page.getByLabel(name + " reviewed")).not.toBeChecked();
  for (const name of reviews) await page.getByLabel(name + " reviewed").check();
  await expect(
    page.getByRole("button", { name: "Approve card", exact: true }),
  ).toBeEnabled();
});

test("Academy beta is visible on the map, in lessons and training", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(path);
  const badge = page.locator(".beta-badge");
  await expect(badge).toHaveText("Beta");
  await expect(page.locator(".beta-note")).toContainText("Freigabe");
  await mission(page, 0).click();
  await expect(badge).toBeInViewport();
  await page.getByLabel("Sprache / Language").selectOption("en");
  await page.getByRole("link", { name: "Learn", exact: true }).click();
  await expect(page.locator(".sky")).toContainText("ChessClue Academy · Beta");
  await expect(page.locator(".beta-note")).toContainText("human chess coach");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
