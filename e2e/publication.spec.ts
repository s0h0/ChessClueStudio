import { reviews } from "../src/model";
import { audit, hash } from "../src/quality/audit";
import { newBook, required } from "../src/publishing/model";
import { defaults } from "../src/publishing/defaults";
import { encryptJSON } from "../src/vault";
import { test, expect } from "@playwright/test";
import { samples } from "../src/samples";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { unzipSync, strFromU8 } from "fflate";
test("configure, inspect both paperbacks, download and reopen privately", async ({
  page,
}, info) => {
  const p = samples();
  p.cards = Array.from({ length: 48 }, (_, i) => ({
    ...p.cards[0],
    id: "Q" + (i + 1),
  }));
  p.cards.push({
    ...p.cards[0],
    id: "OMITTED",
    module: "M02",
    question: { en: "SECRET-SENTINEL", de: "SECRET-SENTINEL" },
  });
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  const summary = page.getByText("Book Publishing · KDP");
  await summary.focus();
  await page.keyboard.press("Enter");
  const ui = page.locator(".publication");
  await ui.getByText("Select all in source order").click();
  await ui.getByRole("checkbox", { name: /^M02 / }).uncheck();
  const down = ui.getByLabel("Move down Q1", { exact: true });
  await down.focus();
  await page.keyboard.press("Enter");
  await expect(down).toBeFocused();
  await ui.getByLabel("Move up Q1", { exact: true }).click();
  await ui.getByText("2 · Metadata and cover").click();
  const title = ui.getByLabel(/^title \*/i);
  await expect(title).toHaveValue("ChessClue Chess Quiz");
  await expect(ui.getByLabel(/^list price/i)).toHaveValue("");
  await expect(ui.getByLabel(/^author/i)).toHaveAttribute(
    "placeholder",
    /Pending/,
  );
  await title.fill("Knight practice");
  await ui
    .getByLabel("Back description")
    .fill("Read the board and find the knight.");
  await ui.getByText("Encrypted settings", { exact: true }).click();
  const pass = ui.getByLabel(/Book passphrase/),
    key = crypto.randomUUID();
  await pass.fill(key);
  const settings = page.waitForEvent("download");
  await ui.getByText("Save encrypted settings").click();
  const path = await (await settings).path();
  expect(readFileSync(path, "utf8")).not.toContain("Knight practice");
  for (const plan of ["Q1", "A1"]) {
    if (plan === "A1") {
      await ui.getByLabel(/Plan ·/).selectOption(plan);
      await expect(ui.getByText("Download draft ZIP")).toHaveCount(0);
      await ui.getByLabel("Interior bleed").check();
      await ui.getByLabel("Edition language").selectOption("de");
      await expect(title).toHaveValue("Knight practice");
      await expect(ui.getByLabel(/^list price/i)).toHaveValue("");
      await expect(ui.getByLabel(/^subtitle/i)).toHaveValue("Das Arbeitsheft");
    }
    await ui.getByText("Validate and preview").click();
    await expect(
      ui.getByRole("img", { name: "Full cover wrap" }),
    ).toContainText("Knight practice");
    await ui
      .getByLabel("Physical page")
      .selectOption(plan === "Q1" ? "5" : "9");
    const preview = ui.getByRole("img", { name: /Page/ });
    await expect(preview).toContainText(
      plan === "Q1" ? "Start with" : "Beginne",
    );
    await expect(preview).not.toContainText("d4.");
    await expect(ui.getByText("Download release candidate ZIP")).toBeDisabled();
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await ui.evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(1);
    const download = page.waitForEvent("download", { timeout: 30000 });
    await ui.getByText("Download draft ZIP").click();
    const file = await download;
    await file.saveAs(info.outputPath(plan + ".zip"));
    const entries = unzipSync(readFileSync(await file.path()));
    const manifest = JSON.parse(strFromU8(entries["manifest.json"]));
    expect(Object.keys(entries)).toHaveLength(11);
    for (const [name, value] of Object.entries(entries))
      if (!/\.(png|pdf)$/.test(name))
        expect(strFromU8(value)).not.toMatch(/OMITTED|SECRET-SENTINEL/);
    expect(manifest.refs[0].question).toBe(plan === "Q1" ? 5 : 9);
    expect(Object.keys(manifest.sha256)).toHaveLength(10);
    for (const [name, sum] of Object.entries(manifest.sha256))
      expect(createHash("sha256").update(entries[name]).digest("hex")).toBe(
        sum,
      );
  }
  await title.fill("Changed");
  await pass.fill(key);
  await ui.getByLabel("Open book settings").setInputFiles(path);
  await expect(title).toHaveValue("Knight practice");
  await expect(ui.getByLabel(/Plan ·/)).toHaveValue("Q1");
});

test("compact colour quiz exports all 345 cards with answers after a page turn", async ({
  page,
}, info) => {
  test.setTimeout(180000);
  const p = samples();
  p.cards = Array.from({ length: 345 }, (_, i) => ({
    ...p.cards[0],
    id: "SYNTHETIC-" + (i + 1),
  }));
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  await page.getByText("Book Publishing · KDP").click();
  const ui = page.locator(".publication");
  await expect(ui.getByLabel("Quiz trim size")).toHaveValue("5x8");
  await expect(ui.getByLabel("Interior ink")).toHaveValue("premium-color");
  await expect(ui.getByLabel("Quiz answer placement")).toHaveValue("turn");
  await ui.getByText("Select all in source order").click();
  await expect(ui.getByText(/345 cards = 690/)).toBeVisible();
  await ui.getByText("Validate and preview").click();
  await expect(ui.getByLabel("Physical page")).toBeVisible({ timeout: 30000 });
  const preview = ui.getByRole("img", { name: /Page/ });
  await ui.getByLabel("Physical page").selectOption("5");
  await expect(preview).toContainText("Start with");
  await expect(preview).not.toContainText("d4.");
  expect(await preview.locator('[fill="#92ada3"]').count()).toBeGreaterThan(0);
  await ui.getByLabel("Physical page").selectOption("6");
  await expect(preview).toContainText("d4.");
  await ui.getByLabel("Physical page").selectOption("693");
  await expect(preview).toContainText("Exercise 345");
  await ui.getByLabel("Physical page").selectOption("694");
  await expect(preview).toContainText("Solution 345");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await ui.evaluate((e) => e.scrollWidth - e.clientWidth),
  ).toBeLessThanOrEqual(1);
  const download = page.waitForEvent("download", { timeout: 120000 });
  await ui.getByText("Download draft ZIP").click();
  const file = await download;
  await file.saveAs(info.outputPath("compact-345.zip"));
  const entries = unzipSync(readFileSync(await file.path()));
  const spec = JSON.parse(strFromU8(entries["print-spec.json"]));
  expect(spec).toMatchObject({
    pages: 704,
    ink: "premium-color",
    answerPlacement: "turn",
    trim: { width: 5, height: 8 },
  });
  expect(spec.spine).toBeCloseTo(704 * 0.002347, 8);
  expect(spec.colour).toContain("RGB color interior");
  expect(strFromU8(entries["upload-checklist.md"])).toContain("Premium color");
  const manifest = JSON.parse(strFromU8(entries["manifest.json"]));
  expect(manifest.refs).toHaveLength(345);
  for (const ref of manifest.refs) {
    expect(ref.question % 2).toBe(1);
    expect(ref.solution).toBe(ref.question + 1);
  }
  for (const [name, sum] of Object.entries(manifest.sha256))
    expect(createHash("sha256").update(entries[name]).digest("hex")).toBe(sum);
  await ui.getByLabel("Interior ink").selectOption("standard-color");
  await ui.getByText("Validate and preview").click();
  await expect(ui.getByRole("alert")).toContainText("600");
  await expect(ui.getByText("Download draft ZIP")).toHaveCount(0);
});

test("release candidate requires current approvals and a separate review reference", async ({
  page,
}) => {
  const p = samples();
  p.cards = p.cards.slice(0, 1);
  // Synthetic review fixture only. No project, baseline or saved approval is changed.
  const c = p.cards[0];
  c.approved = true;
  c.checks = [...reviews];
  c.reviewFingerprint = audit(p).fingerprints.get(c.id);
  const book = newBook(p);
  book.selection = [{ id: c.id, digest: hash(c) }];
  for (const key of required) book.metadata[key] = "Synthetic " + key;
  Object.assign(book.metadata, {
    currency: "EUR",
    listPrice: "12.30",
    isbnMode: "kdp-free",
    lowContent: "no",
    aiText: "no",
    aiTranslation: "no",
    aiImages: "no",
  });
  const key = crypto.randomUUID();
  const buffer = Buffer.from(await encryptJSON(book, key));
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  await page.getByText("Book Publishing · KDP").click();
  const ui = page.locator(".publication");
  await ui.getByText("Encrypted settings", { exact: true }).click();
  await ui.getByLabel(/Book passphrase/).fill(key);
  await ui.getByLabel("Open book settings").setInputFiles({
    name: "fixture.book",
    mimeType: "application/octet-stream",
    buffer,
  });
  await expect(ui.getByText("1 · Exercises (1)")).toBeVisible();
  const validate = ui.getByText("Validate and preview"),
    release = ui.getByText("Download release candidate ZIP");
  await validate.click();
  await expect(release).toBeDisabled();
  await expect(ui.getByText(/Review and accept draft metadata/)).toBeVisible();
  await ui.getByText("2 · Metadata and cover").click();
  await ui.getByText("Accept suggestions for this edition").click();
  await expect(release).toHaveCount(0);
  await ui
    .getByLabel(/Independent review reference/)
    .fill("Synthetic test only");
  await validate.click();
  await expect(release).toBeEnabled();
  const download = page.waitForEvent("download");
  await release.click();
  const entries = unzipSync(readFileSync(await (await download).path()));
  expect(JSON.parse(strFromU8(entries["metadata.json"])).isbnStatus).toBe(
    "assign-in-kdp",
  );
  expect(JSON.parse(strFromU8(entries["preflight.json"])).eligible).toBe(true);
  await ui.getByLabel("Interior bleed").check();
  await expect(release).toHaveCount(0);
  await expect(ui.getByLabel(/Independent review reference/)).toHaveValue("");
});

test("pocket quiz stacks comparison boards without shrinking or overlapping them", async ({
  page,
}, info) => {
  const p = samples(),
    comparison = structuredClone(p.cards[2]);
  comparison.front.forEach((board, i) => {
    board.label = i ? "B" : "A";
  });
  comparison.question = {
    en: "Which board is rotated: A or B?",
    de: "Welches Brett ist gedreht: A oder B?",
  };
  comparison.answer = { en: "B.", de: "B." };
  comparison.explanation = {
    en: "Board B is viewed from Black.",
    de: "Brett B ist aus Sicht von Schwarz gezeigt.",
  };
  comparison.back = structuredClone(comparison.front);
  comparison.back[1].marks.push({
    from: "d4",
    role: "correct",
    shape: "square",
    stage: 4,
  });
  p.cards = Array.from({ length: 345 }, (_, i) => ({
    ...(i === 1 ? comparison : p.cards[0]),
    id: "LAYOUT-" + i,
  }));
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  await page.getByText("Book Publishing · KDP").click();
  const ui = page.locator(".publication");
  await ui.getByText("Select all in source order").click();
  await ui.getByText("Validate and preview").click();
  await expect(ui.getByLabel("Physical page")).toBeVisible({ timeout: 30000 });
  await ui.getByLabel("Physical page").selectOption("7");
  const preview = ui.getByRole("img", { name: /Page/ });
  const boards = preview.locator("g[aria-label]");
  await expect(boards).toHaveCount(2);
  await expect(boards.nth(0)).toHaveAttribute("aria-label", /^white/);
  await expect(boards.nth(1)).toHaveAttribute("aria-label", /^black/);
  await expect(
    boards.nth(0).locator("text").filter({ hasText: /^A$/ }),
  ).toHaveCount(1);
  await expect(
    boards.nth(1).locator("text").filter({ hasText: /^B$/ }),
  ).toHaveCount(1);
  await expect(preview.locator("[data-book-chosen]")).toHaveCount(0);
  const boxes = await boards.evaluateAll((elements) =>
    elements.map((e) => {
      const b = (e as SVGGraphicsElement).getBBox();
      return { x: b.x, y: b.y, width: b.width, height: b.height };
    }),
  );
  // The 175 pt diagram includes its 0.65-square coordinate margin.
  expect(boxes[0].width).toBeGreaterThanOrEqual((175 * 8) / 8.65);
  expect(boxes[1].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
  await preview.screenshot({ path: info.outputPath("comparison.png") });
  await ui.getByLabel("Physical page").selectOption("8");
  await expect(preview.locator('[data-book-chosen="B"]')).toHaveCount(1);
  await ui.getByLabel("Interior ink").selectOption("black");
  await ui.getByText("Validate and preview").click();
  await ui.getByLabel("Physical page").selectOption("7");
  expect(await preview.locator('[fill="#92ada3"]').count()).toBe(0);
  expect(await preview.locator('[fill="#bbbbbb"]').count()).toBeGreaterThan(0);
  await ui.getByLabel("Physical page").selectOption("8");
  await expect(preview.locator('[data-book-chosen="B"]')).toHaveCount(1);
});

test("legacy book replaces pocket defaults when reopening encrypted settings", async ({
  page,
}) => {
  const p = samples();
  p.cards = p.cards.slice(0, 1);
  const { quizTrim, quizLayout, automatic, suggestionsAccepted, ...legacy } =
    newBook(p);
  legacy.ink = "black";
  legacy.metadata = defaults({ plan: "Q1", language: "en" });
  legacy.selection = [{ id: p.cards[0].id, digest: hash(p.cards[0]) }];
  const key = crypto.randomUUID();
  const buffer = Buffer.from(await encryptJSON(legacy, key));
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  await page.getByText("Book Publishing · KDP").click();
  const ui = page.locator(".publication");
  await expect(ui.getByLabel("Quiz trim size")).toHaveValue("5x8");
  await ui.getByText("Encrypted settings", { exact: true }).click();
  await ui.getByLabel(/Book passphrase/).fill(key);
  await ui
    .getByLabel("Open book settings")
    .setInputFiles({
      name: "legacy.book",
      mimeType: "application/octet-stream",
      buffer,
    });
  await expect(ui.getByLabel("Quiz trim size")).toHaveValue("6x9");
  await expect(ui.getByLabel("Quiz answer placement")).toHaveValue("facing");
  await expect(ui.getByLabel("Interior ink")).toHaveValue("black");
  await ui.getByText("Validate and preview").click();
  await ui.getByLabel("Physical page").selectOption("4");
  const preview = ui.getByRole("img", { name: /Page/ });
  await expect(preview).toContainText("Start with");
  await expect(preview.locator("svg")).toHaveAttribute("width", "432");
  await expect(preview.locator("svg")).toHaveAttribute("height", "648");
  await ui.getByLabel("Physical page").selectOption("5");
  await expect(preview).toContainText("On d4.");
});

test("pale project colours cannot hide essential book text", async ({
  page,
}, info) => {
  const p = samples();
  p.cards = p.cards.slice(0, 1);
  p.layout.brand = p.layout.palette.correct = "#ffffff";
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  await page.getByText("Book Publishing · KDP").click();
  const ui = page.locator(".publication");
  await ui.getByText("Select all in source order").click();
  await ui.getByText("Validate and preview").click();
  const preview = ui.getByRole("img", { name: /Page/ });
  await expect(
    preview.locator("text").filter({ hasText: "ChessClue" }).first(),
  ).toHaveAttribute("fill", "#222222");
  await ui.getByLabel("Physical page").selectOption("5");
  await expect(
    preview.locator("text").filter({ hasText: /^Exercise 1/ }),
  ).toHaveAttribute("fill", "#222222");
  await ui.getByLabel("Physical page").selectOption("6");
  await expect(
    preview.locator("text").filter({ hasText: /^Solution 1/ }),
  ).toHaveAttribute("fill", "#222222");
  const download = page.waitForEvent("download");
  await ui.getByText("Download draft ZIP").click();
  await (await download).saveAs(info.outputPath("pale-palette.zip"));
});

test("KDP combines Lernziele and excludes unsupported formats", async ({
  page,
}) => {
  const p = samples();
  p.cards = ["Files", "Ranks", "Colours", "Files", "Rules", "Story"].map((objective, i) => ({
    ...p.cards[0],
    id: "Q" + i,
    objective,
    module: i === 1 ? "M02" : "M01",
    editions: i >= 4 ? [{ deck: "basics", level: 1 }] : p.cards[0].editions,
    kind: i >= 4 ? "rules" : i === 3 ? "creative" : p.cards[0].kind,
    reverse: i === 3 ? "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==" : undefined,
  }));
  p.cards[0].front = ["A", "B"].map((label) => ({
    ...p.cards[0].front[0],
    fen: "8/8/8/8/3N1p2/8/8/8 w - - 0 1",
    coordinates: false,
    label,
  }));
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  await page.getByText("Book Publishing · KDP").click();
  const ui = page.locator(".publication");
  const first = ui.getByRole("checkbox", { name: /^M01 / });
  const second = ui.getByRole("checkbox", { name: /^M02 / });
  const order = ui.locator("ol li");
  await expect(ui.locator("fieldset input[type=checkbox]")).toHaveCount(2);
  await ui.getByText("3 cards unavailable for KDP").click();
  await expect(ui.getByText(/Q3 .*Unsupported/)).toBeVisible();
  await expect(ui.getByText(/Q4 .*Rules and story/)).toBeVisible();
  await first.check();
  await second.check();
  await expect(ui.getByRole("button", { name: /^Remove Q/ })).toHaveCount(0);
  await expect(order).toHaveText([/^Q0/, /^Q2/, /^Q1/]);
  await first.uncheck();
  await expect(order).toHaveText([/^Q1/]);
  await ui.getByText("Select all in source order").click();
  await expect(order).toHaveText([/^Q0/, /^Q1/, /^Q2/]);
  await ui.getByText("Validate and preview").click();
  await expect(ui.getByRole("img", { name: "Full cover wrap" })).toBeVisible();
  await ui.getByLabel("Physical page").selectOption("5");
  const pair = ui.getByRole("img", { name: /Page/ }).locator("g[aria-label]");
  await expect(pair).toHaveCount(2);
  const [left, right] = await pair.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().toJSON()),
  );
  expect(left.right).toBeLessThan(right.left);
  await ui.getByText("Clear selection").click();
  await expect(first).not.toBeChecked();
  await expect(second).not.toBeChecked();
  await expect(ui.getByText("Download draft ZIP")).toHaveCount(0);
});
