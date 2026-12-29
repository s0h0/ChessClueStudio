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
  await host.clock.install();
  await host.evaluate(() => {
    const Base = window.WebSocket;
    window.WebSocket = class extends Base {
      constructor(...args) {
        super(...args);
        if (this.url.includes("peerjs")) window.directory = this;
      }
    };
  });
  await host.getByText("Raum erstellen", { exact: true }).click();
  const code = await host.locator(".invite strong").innerText();
  await host.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    window.directory.close();
  });
  await host.getByText(/Einladungen kurz pausiert/).waitFor();
  await host.clock.fastForward(105000);
  await host.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  assert.equal(await host.locator(".invite strong").innerText(), code);
  console.log("Host kept room after simulated 105s background disconnect");
  const guest = await open();
  await guest.getByLabel("Raumcode").fill(code);
  await guest.getByText("Raum beitreten", { exact: true }).click();
  await guest.getByText("Verbindung geprüft", { exact: true }).waitFor();
  assert.match(
    await guest.getByLabel("Verbindungsprotokoll").inputValue(),
    /round trip verified/,
  );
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
  // Simulate a silent channel after an app switch without closing signaling.
  await host.evaluate(() => {
    const original = RTCDataChannel.prototype.send;
    RTCDataChannel.prototype.send = function (data) {
      if (
        typeof data !== "string" &&
        new TextDecoder().decode(data) === '"pong"'
      ) {
        RTCDataChannel.prototype.send = original;
        return;
      }
      return original.call(this, data);
    };
  });
  await guest.evaluate(() => {
    window.dispatchEvent(new Event("online"));
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("pageshow"));
  });
  await guest.waitForFunction(
    () =>
      document
        .querySelector('textarea[aria-label="Verbindungsprotokoll"]')
        ?.value.includes("round trip verified"),
    null,
    { timeout: 35000 },
  );
  const resumed = await guest.getByLabel("Verbindungsprotokoll").inputValue();
  assert.match(resumed, /round trip timeout/);
  assert.equal((resumed.match(/attempt .* reconnect/g) || []).length, 1);
  assert.equal(await host.locator(".roster > div").count(), 2);
  console.log("Silent channel rejoined once with two seats");
  if (process.env.MISSING) {
    const missing = await open();
    const wrong = code === "AAAAAA" ? "BBBBBB" : "AAAAAA";
    await missing.getByLabel("Raumcode").fill(wrong);
    await missing.getByText("Raum beitreten", { exact: true }).click();
    await missing.getByRole("alert").waitFor({ timeout: 100000 });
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
