import { reviews } from "../src/model";
import { audit, hash } from "../src/quality/audit";
import { newBook, required } from "../src/publishing/model";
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
  await ui.getByLabel("Remove OMITTED").click();
  const down = ui.getByLabel("Move down Q1", { exact: true });
  await down.focus();
  await page.keyboard.press("Enter");
  await expect(down).toBeFocused();
  await ui.getByLabel("Move up Q1", { exact: true }).click();
  await ui.getByText("2 · Metadata and cover").click();
  const title = ui.getByLabel(/^title \*/i);
  await expect(title).toHaveValue("ChessClue Chess Quiz");
  await expect(ui.getByLabel(/^list price/i)).toHaveValue("10.00");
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
      await expect(ui.getByLabel(/^list price/i)).toHaveValue("13.00");
      await expect(ui.getByLabel(/^subtitle/i)).toHaveValue(
        "Das Arbeitsheft",
      );
    }
    await ui.getByText("Validate and preview").click();
    await expect(
      ui.getByRole("img", { name: "Full cover wrap" }),
    ).toContainText("Knight practice");
    await ui
      .getByLabel("Physical page")
      .selectOption(plan === "Q1" ? "4" : "9");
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
    expect(manifest.refs[0].question).toBe(plan === "Q1" ? 4 : 9);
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

test("KDP combines Lernziele and excludes unsupported formats", async ({
  page,
}) => {
  const p = samples();
  p.cards = ["Files", "Ranks", "Files", "Files"].map((objective, i) => ({
    ...p.cards[0],
    id: "Q" + i,
    objective,
    kind: i === 3 ? "creative" : p.cards[0].kind,
    reverse: i === 3 ? "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==" : undefined,
  }));
  await page.route("**/ChessClueMaster.json", (r) => r.fulfill({ json: p }));
  await page.goto("/#studio");
  await page.locator(".management:not([open]) summary").click();
  await page.getByText("Print Studio").click();
  await page.getByText("Book Publishing · KDP").click();
  const ui = page.locator(".publication");
  const files = ui.getByRole("checkbox", { name: /^Files / });
  const ranks = ui.getByRole("checkbox", { name: /^Ranks / });
  const order = ui.locator("ol li");
  await expect(ui.getByLabel(/Q3 .*Unsupported/)).toBeDisabled();
  await ui.getByRole("checkbox", { name: /^Q0 / }).check();
  await expect(files).toHaveJSProperty("indeterminate", true);
  await files.check();
  await ranks.check();
  await expect(order).toHaveText([/^Q0/, /^Q2/, /^Q1/]);
  await files.uncheck();
  await expect(order).toHaveText([/^Q1/]);
  await ui.getByText("Select all in source order").click();
  await expect(order).toHaveText([/^Q0/, /^Q1/, /^Q2/]);
  await ui.getByText("Validate and preview").click();
  await expect(ui.getByRole("img", { name: "Full cover wrap" })).toBeVisible();
  await ui.getByText("Clear selection").click();
  await expect(files).not.toBeChecked();
  await expect(ranks).not.toBeChecked();
  await expect(ui.getByText("Download draft ZIP")).toHaveCount(0);
});
