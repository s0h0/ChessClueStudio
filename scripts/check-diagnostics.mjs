import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const url = process.env.ROOM_URL || "http://127.0.0.1:4302/spiel/";
try {
  const open = async () => {
    const page = await browser.newPage({
      viewport: { width: 360, height: 740 },
    });
    page.setDefaultTimeout(25000);
    await page.goto(url + "#spielen/raum/debug");
    await page.getByLabel("Verbindungsprotokoll").waitFor();
    await page.getByLabel("Dein Spielname").fill("TestFalke");
    return page;
  };
  const host = await open();
  await host.getByText("Raum erstellen", { exact: true }).click();
  const code = await host.locator(".invite strong").innerText();
  const guest = await open();
  await guest.getByLabel("Raumcode").fill(code);
  await guest.getByText("Raum beitreten", { exact: true }).click();
  for (const p of [host, guest]) {
    await p.locator(".roster > div").nth(1).waitFor();
    const log = await p.getByLabel("Verbindungsprotokoll").inputValue();
    assert.match(log, /session start/);
    assert.match(log, /guest accepted|room accepted/);
    assert.ok(!log.includes(code));
    assert.doesNotMatch(
      log,
      /TestFalke|127\.0\.0\.1|https?:|wss?:|[0-9a-f]{8}-[0-9a-f]{4}-/i,
    );
    console.log(log.split("\n").slice(-4).join("\n"));
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const download = p.waitForEvent("download");
    await p.getByText("Speichern", { exact: true }).click();
    const file = await download;
    assert.match(file.suggestedFilename(), /ChessClue-.*\.txt/);
    const exported = await readFile(await file.path(), "utf8");
    assert.ok(exported.startsWith(log));
    assert.ok(!exported.includes(code) && !exported.includes("TestFalke"));
    await p.getByText("Leeren", { exact: true }).click();
    assert.doesNotMatch(
      await p.getByLabel("Verbindungsprotokoll").inputValue(),
      /session start/,
    );
  }
  if (process.env.MISSING) {
    const missing = await open();
    const wrong = code === "AAAAAA" ? "BBBBBB" : "AAAAAA";
    await missing.getByLabel("Raumcode").fill(wrong);
    await missing.getByText("Raum beitreten", { exact: true }).click();
    await missing.getByRole("alert").waitFor({ timeout: 52000 });
    const log = await missing.getByLabel("Verbindungsprotokoll").inputValue();
    console.log(log.slice(-350));
    assert.match(log, /attempt 2 initial/);
    assert.match(log, /session failed/);
    assert.ok(!log.includes(wrong));
    console.log("Missing room OK");
  }
} finally {
  await browser.close();
}
