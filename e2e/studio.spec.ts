import { test, expect } from "@playwright/test";
import { samples } from "../src/samples";
test.beforeEach(async ({ page }) => {
  await page.route("**/ChessClueMaster.json", (route) =>
    route.fulfill({ json: samples() }),
  );
  page.on("pageerror", (e) => console.error(e.message));
  page.on("dialog", (d) => d.accept());
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await expect(page.locator("article")).toHaveCount(11);
});
test("edit and lock", async ({ page }) => {
  await page.getByText("New card").click();
  await page
    .getByRole("textbox", { name: "Question", exact: true })
    .fill("Test synthetic exercise");
  await page.getByText("Chessboards & annotations").click();
  await page.getByRole("button", { name: "e4 ." }).click();
  await expect(page.getByLabel("Position · FEN")).toHaveValue(/4N3/);
  await page.getByText("Duplicate", { exact: true }).click();
  await page.getByLabel("Delete", { exact: true }).click();
  await expect(page.locator("article")).toHaveCount(12);
  await page.locator("nav").getByText("Workspace").click();
  const key = crypto.randomUUID();
  await page.getByLabel("Local passphrase").fill(key);
  await page.getByText("Save encrypted", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("success");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "Test synthetic",
  );
  await page.getByText("Lock", { exact: true }).click();
  await page.getByLabel("Local passphrase").fill(key);
  await page.getByText("Unlock saved").click();
  await expect(page.locator("article")).toHaveCount(12);
  await page.getByLabel("Search cards").fill("Test synthetic");
  await expect(page.locator("article")).toHaveCount(1);
});
test("proof", async ({ page }, info) => {
  await page.getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  const file = page.waitForEvent("download", { timeout: 15000 });
  await page.getByText("Export PDF proof").click();
  await expect(page.getByRole("status")).toHaveText("Completed successfully", {
    timeout: 12000,
  });
  await (await file).saveAs(info.outputPath("proof.pdf"));
});
test("mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const label of [
    "Decks",
    "Curriculum",
    "Review",
    "Print Studio",
    "Workspace",
    "Catalogue",
  ]) {
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page.locator("nav").getByText(label).click();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  }
});
test("spreadsheet", async ({ page }) => {
  await page.locator("nav").getByText("Workspace").click();
  for (const ext of ["XLSX", "CSV"]) {
    const download = page.waitForEvent("download");
    await page.getByText(ext, { exact: true }).click();
    const f = await download;
    await page.getByLabel("Import project").setInputFiles({
      name: f.suggestedFilename(),
      mimeType: "application/octet-stream",
      buffer: await (await import("node:fs/promises")).readFile(await f.path()),
    });
    await expect(page.locator("article")).toHaveCount(11);
    await page.locator("nav").getByText("Workspace").click();
  }
});
test("overflow blocks proof", async ({ page }) => {
  await page.locator(".thumb").first().click();
  await page
    .getByRole("textbox", { name: "Question", exact: true })
    .fill("overflow ".repeat(60));
  await expect(page.getByText(/exceeds safe area/)).toBeVisible();
  await page.getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  await page.getByText("Export PDF proof").click();
  await expect(page.getByRole("status")).toContainText("Overflow");
});
test("duplex and screenshots", async ({ page }, info) => {
  await page.screenshot({ path: info.outputPath("catalogue.png") });
  await page.locator(".thumb").first().click();
  await page.screenshot({ path: info.outputPath("editor.png") });
  await page.getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  await page.getByLabel("Pages").selectOption("A4 duplex");
  const file = page.waitForEvent("download");
  await page.getByText("Export PDF proof").click();
  await (await file).saveAs(info.outputPath("duplex.pdf"));
});
test("review sign-off is cleared by edits", async ({ page }) => {
  await page.locator("nav").getByText("Review").click();
  await page.locator(".thumb").first().click();
  for (const name of ["Language", "Chess", "Teaching", "Sources", "Layout"])
    await page.getByLabel(name + " reviewed").check();
  await page.getByText("Approve card", { exact: true }).click();
  await expect(page.getByText("Reopen", { exact: true })).toBeVisible();
  await page.getByText("Content · EN").click();
  await page
    .getByRole("textbox", { name: "Question", exact: true })
    .fill("Updated synthetic question");
  await expect(page.getByText("Approve card", { exact: true })).toBeDisabled();
});
test("German knowledge, action and rules proofs", async ({ page }) => {
  await page.getByLabel("Content language").selectOption("de");
  await page.getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  for (const deck of ["fun", "actions"]) {
    await page
      .getByRole("combobox", { name: "Deck", exact: true })
      .selectOption(deck);
    const download = page.waitForEvent("download", { timeout: 15000 });
    await page.getByText("Export PDF proof").click();
    expect((await download).suggestedFilename()).toContain("proof.pdf");
  }
  const rules = page.waitForEvent("download", { timeout: 15000 });
  await page.getByText("Download rules", { exact: false }).click();
  expect((await rules).suggestedFilename()).toContain("rules");
});
test("phone menu keeps full labels and objective counts readable", async ({
  page,
}, info) => {
  for (const width of [320, 360, 412, 768]) {
    await page.setViewportSize({ width, height: 820 });
    await page.evaluate(
      () => (document.documentElement.style.fontSize = "18px"),
    );
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    await menu.click();
    const nav = page.locator("nav");
    await expect(nav.getByRole("button")).toHaveCount(7);
    const fits = await nav.locator("button").evaluateAll((nodes) =>
      nodes.every((node) => {
        const r = node.getBoundingClientRect();
        return (
          node.scrollWidth <= node.clientWidth &&
          r.height >= 44 &&
          r.left >= 0 &&
          r.right <= innerWidth
        );
      }),
    );
    expect(fits).toBe(true);
    if (width === 360)
      await page.screenshot({ path: info.outputPath("menu.png") });
    await nav.getByText("Curriculum").click();
    await expect(nav).toBeHidden();
    expect(
      await page
        .locator(".coverage")
        .evaluate((t) => t.scrollWidth <= t.parentElement!.clientWidth),
    ).toBe(true);
    if (width === 360)
      await page.screenshot({ path: info.outputPath("curriculum.png") });
    await menu.click();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  }
});
test("design comparison uses the same translated exercise across all themes", async ({
  page,
}, info) => {
  await page.goto("/#design");
  await expect(page.locator(".turn")).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: info.outputPath("design.png") });
  for (const lang of ["de", "en"]) {
    await page.getByLabel("Content language").selectOption(lang);
    for (let i = 0; i < 6; i++) {
      await page.getByLabel("Preview card").selectOption({ index: i });
      for (let side = 0; side < 2; side++) {
        await expect(
          page.locator(".design .warn"),
          lang + " " + i + " " + side,
        ).toHaveCount(0);
        await expect(
          page.locator(
            '.turn svg[aria-label="' + (side ? "Back" : "Front") + '"]',
          ),
        ).toHaveCount(3);
        await page.locator(".turn").first().click();
      }
    }
  }
});
test("Modern gives diagrams the available area and repeats rewards on both sides", async ({
  page,
}) => {
  await page.goto("/#modern");
  const pair = page.locator(".modern-pair");
  await expect(pair.locator("svg")).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
  const sizes = await pair
    .locator("[data-board-mm]")
    .evaluateAll((nodes) =>
      nodes.map((el) => Number(el.getAttribute("data-board-mm"))),
    );
  // One visible hint is measured before sizing the board.
  expect(sizes[0]).toBeGreaterThan(46);
  await expect(pair.locator('[data-side="question"]')).toHaveText("?");
  await expect(pair.locator('[data-side="solution"]')).toHaveText("✓");
  await expect(pair.locator("[data-print-hint]")).toHaveCount(1);
  await expect(pair.locator(".proof-card").last()).not.toContainText(
    "Beginne mit dem Buchstaben",
  );
  await page.getByLabel("Preview card").selectOption({ index: 5 });
  expect(
    Number(
      await pair
        .locator("[data-board-mm]")
        .first()
        .getAttribute("data-board-mm"),
    ),
  ).toBeGreaterThan(52);
  await expect(
    pair.locator(".proof-card").first().locator("[data-print-hint]"),
  ).toHaveCount(0);
  await expect(
    pair.locator(".proof-card").last().locator("[data-print-hint]"),
  ).toHaveCount(1);
  expect(sizes[1]).toBeGreaterThan(40);
  for (const [index, count] of [1, 2, 3, 1, 4, 5, 0].entries()) {
    await page.getByLabel("Preview card").selectOption({ index });
    for (const panel of await pair.locator(".proof-card").all()) {
      await expect(panel.locator("[data-bulb]")).toHaveCount(count);
      if (count)
        await expect(panel.locator('[aria-label$=" points"] text')).toHaveCount(
          0,
        );
    }
  }
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("piece and colour comparison previews trim and applies to print", async ({
  page,
}) => {
  await page.goto("/#modern");
  await page.evaluate(() => document.fonts.ready);
  const front = page.locator(".modern-pair svg").first();
  await expect(front).toHaveAttribute("viewBox", "3 3 63 88");
  await expect(page.locator(".sets [data-piece]")).toHaveCount(60);
  const title = front.locator("[data-centered]").first();
  await expect(title).toBeVisible();
  const delta = await title.evaluate((el) => {
    const a = el.getBoundingClientRect(),
      b = el.closest("svg")!.getBoundingClientRect();
    return Math.abs(a.left + a.width / 2 - b.left - b.width / 2);
  });
  expect(delta).toBeLessThan(4);
  await page.locator('[data-set="classic"]').click();
  await page.getByText("Fjord", { exact: true }).click();
  await expect(front.locator('[fill="#7494b5"]').first()).toBeAttached();
  await page.locator("#board-design .primary").click();
  if (
    !(await page
      .locator(".management")
      .evaluate((el) => el.hasAttribute("open")))
  )
    await page.locator(".management summary").click();
  await page.locator("nav").getByText("Print Studio").click();
  await expect(
    page.locator('svg[viewBox="0 0 69 94"] [fill="#7494b5"]').first(),
  ).toBeAttached();
  await page.locator("nav").getByText("Card design").click();
  await expect(page.locator('[data-set="classic"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.setViewportSize({ width: 320, height: 740 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
test("public trial handles a rotated board, multiple targets and blocking check", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/spiel/#probieren");
  const hit = async (s: string) =>
    page.locator('.demo [aria-label^="' + s + ' "]').click();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: false });
  await hit("b6");
  await expect(page.getByText(/Versuch es/)).toBeVisible();
  await page.locator('[data-square="c6"]').focus();
  await page.keyboard.press("Enter");
  await expect(button("Nächste")).toBeFocused();
  await expect(page.getByText("Richtig!")).toBeVisible();
  await button("Nächste").click();
  await hit("c5");
  await expect(button("Prüfen")).toHaveCount(0);
  await expect(button("Nächste")).toHaveCount(0);
  await hit("f6");
  await expect(page.locator(".demo [data-to]")).toHaveCount(2);
  await button("Nächste").click();
  await hit("e2");
  await expect(page.getByText("Richtig!")).toBeVisible();
  await button("Noch einmal").click();
  await page.getByText("Regeln", { exact: true }).click();
  await expect(page.locator("#regeln #probieren")).toBeVisible();
  await expect(page.locator("#regeln")).not.toContainText(
    "Aktionskarten dazumischen",
  );
  await page.goto("/spiel/#kaufen");
  await page.getByText("ClueCards · Spielregeln").first().click();
  await expect(
    page.locator("#kaufen article").first().locator("details[open] details"),
  ).toHaveCount(5);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("numbered lessons, hint clearance and illustrated choice explanation", async ({
  page,
}) => {
  await page.goto("/#modern");
  const pair = page.locator(".modern-pair");
  await expect(pair.locator("[data-sequence]")).toHaveText(["001", "001"]);
  await expect(
    pair.locator("[data-print-hint] [data-unicorn-icon]"),
  ).toHaveCount(1);
  await expect(pair).not.toContainText("Tipp ·");
  const hint = await pair.locator("[data-print-hint]").boundingBox();
  const footer = await pair.locator("[data-side=question]").boundingBox();
  const number = await pair.locator("[data-sequence]").first().boundingBox();
  expect(number!.y).toBeGreaterThan(footer!.y - 1);
  expect(number!.y + number!.height).toBeLessThan(
    footer!.y + footer!.height + 1,
  );
  expect(hint!.y + hint!.height).toBeLessThan(footer!.y - 3);
  await page.getByLabel("Next card").click();
  await expect(pair.locator("[data-sequence]")).toHaveText(["002", "002"]);
  await expect(pair.locator("[data-from=d4][data-to=f5]")).toHaveCount(1);
  await page.getByLabel("Content language").selectOption("en");
  await expect(pair).toContainText("jump");
});
test("menu, illustrated title bars and five piece sets", async ({ page }) => {
  await expect(
    page.getByRole("link", { name: "Card Battle online", exact: true }),
  ).toHaveAttribute("href", "#spielen");
  await expect(
    page.getByRole("link", { name: "Regeln", exact: true }),
  ).toHaveAttribute("href", "#regeln");
  await page.goto("/#design");
  await expect(page.locator("[data-set]")).toHaveCount(5);
  for (const set of ["pals", "royal"])
    await page.locator('[data-set="' + set + '"]').click();
  for (const side of ["question", "solution"]) {
    await expect(page.locator('.turn [data-side="' + side + '"]')).toHaveCount(
      3,
    );
    for (const header of await page.locator(".turn [data-card-header]").all()) {
      const offsets = await header.evaluate((el) =>
        ["[data-brand-icon]", "[data-brand-name]", "[data-score-band]"].map(
          (selector) => {
            const b = el.querySelector(selector)!.getBoundingClientRect();
            return b.top + b.height / 2;
          },
        ),
      );
      expect(Math.max(...offsets) - Math.min(...offsets)).toBeLessThan(3);
    }
    await page.locator(".turn").first().click();
  }
});
test("mobile solo and shared asynchronous result", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/spiel/#spielen");
  await page.getByText("Einzelspieler", { exact: true }).click();
  const arena = page.locator("#spielen");
  const field = arena.locator('[aria-label^="e4 "]');
  await field.hover();
  await expect(field).toHaveCSS("outline-style", "none");
  const stroke = await field.evaluate((el) =>
    parseFloat(getComputedStyle(el).strokeWidth),
  );
  expect(stroke).toBeGreaterThan(0);
  expect(stroke).toBeLessThan(0.1);
  for (let i = 0; i < 5; i++) {
    await arena.locator('[aria-label^="a1 "]').click();
    await arena
      .getByText(i === 4 ? "Ergebnis" : "Weiter", { exact: true })
      .click();
  }
  const link = await arena.getByLabel("Einladungslink").inputValue();
  expect(link).toMatch(/#spielen\/v1\/\d+\/00000$/);
  await page.goto(link);
  await arena.getByText("Herausforderung annehmen").click();
  await expect(arena.locator(".score")).toContainText("Runde 1/5");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("Studio switches between play and Academy with the editor intact", async ({
  page,
}) => {
  await page.getByText("New card").click();
  const question = page.getByRole("textbox", { name: "Question", exact: true });
  await question.fill("Keep my unsaved question");
  const nav = page.locator("#sections");
  await nav.getByText("Card Battle online", { exact: true }).click();
  await expect(page.locator(".hero")).toBeVisible();
  await page.getByText("Einzelspieler", { exact: true }).click();
  await expect(page.locator(".hero")).toHaveCount(0);
  await page.getByRole("button", { name: "Hinweis", exact: true }).click();
  await expect(page.locator('.match [data-square][tabindex="0"]')).toHaveCount(
    1,
  );
  await page.locator('.match [data-square="h1"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('.match [data-square="g1"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Weiter", { exact: true })).toBeFocused();
  await expect(page.locator(".match [data-square]")).toHaveCount(0);
  await expect(page.getByText(/Antwort bestätigen/)).toHaveCount(0);
  await page.getByRole("button", { name: "Beenden", exact: true }).click();
  await nav.getByText("Lernen", { exact: true }).click();
  await expect(page.locator(".sky")).toBeVisible();
  await page.getByLabel("Sprache / Language").selectOption("en");
  await expect(page.locator(".academy")).toHaveAttribute("lang", "en");
  await page.locator("[data-mission]").first().click();
  await expect(page.locator(".lesson")).toBeVisible();
  await nav.getByText("Lernen", { exact: true }).click();
  await expect(page.locator(".sky")).toBeVisible();
  await expect(nav.getByText("Üben", { exact: true })).toHaveCount(0);
  await page.getByText("Free quiz").click();
  await expect(page.getByLabel("Topic", { exact: true })).toBeVisible();
  await page.goBack();
  await page.goBack();
  await expect(question).toHaveValue("Keep my unsaved question");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("reports all missing images before downloading a proof", async ({
  page,
}) => {
  await page.locator("nav").getByText("Workspace").click();
  const header =
    "ID,Module,Topic,QuestionType,Difficulty,QuestionText,QuestionTextDE,AnswearText,AnswearTextDE,QuestionImage,AnswearImage";
  const rows = ["first", "second"].map(
    (id) => id + ",A,test,Image,2,Pick,Wähle,Yes,Ja,x.png,y.png",
  );
  await page.getByLabel("Import project").setInputFiles({
    name: "local.csv",
    mimeType: "text/csv",
    buffer: Buffer.from([header, ...rows].join("\n")),
  });
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByText("Print Studio").click();
  await page.getByLabel("Approved only").uncheck();
  await page.getByText("Export PDF proof").click();
  const report = page.getByRole("region", { name: "Validation report" });
  await expect(report).toContainText("first · Missing QuestionImage");
  await expect(report).toContainText("second · Missing AnswearImage");
  const download = page.waitForEvent("download");
  await report.getByRole("button").click();
  expect((await download).suggestedFilename()).toBe("Studio-errors.json");
  await page.getByLabel("Approved only").check();
  await expect(report).toHaveCount(0);
});
