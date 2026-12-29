import { pool } from "../src/pool/catalogue.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = process.env.ROOM_URL || "http://127.0.0.1:4177/spiel/";
import { writeFileSync } from "node:fs";
function phase(name) {
  if (process.env.MONITOR_PHASE) writeFileSync(process.env.MONITOR_PHASE, name);
}
phase("browser");
const browser = await chromium.launch();
const pages = [];
const mode = process.env.MODE || "Klassisch";
const btn = (page, name) => page.getByRole("button", { name, exact: true });
const errors = [];
async function mobile() {
  const p = await browser.newPage({ viewport: { width: 360, height: 800 } });
  if (process.env.RELAY_ONLY)
    await p.addInitScript(() => {
      const Base = window.RTCPeerConnection;
      window.RTCPeerConnection = class extends Base {
        constructor(options) {
          super({ ...options, iceTransportPolicy: "relay" });
          this.addEventListener("icecandidate", (e) => {
            if (e.candidate?.type === "relay") window.relaySeen = true;
          });
        }
      };
    });
  pages.push(p);
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(process.env.MONITOR_PHASE ? 52000 : 14000);
  return p;
}
async function fits(p) {
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "horizontal overflow",
  );
}
try {
  const host = await mobile();
  if (process.env.SIGNAL_DROP) {
    await host.addInitScript(() => {
      const Base = window.WebSocket;
      window.WebSocket = class extends Base {
        constructor(...args) {
          super(...args);
          if (this.url.includes("peerjs")) window.directory = this;
        }
      };
    });
  }
  async function dropDirectory() {
    await host.evaluate(() => window.directory.close());
    await host.getByText(/Einladungen pausiert/).waitFor();
    console.log(
      "Host signaling interrupted",
      (await host.locator(".match").count()) ? "during round" : "before join",
    );
  }
  phase("load");
  await host.goto(url + "#spielen");
  phase("create");
  if (process.env.DIRECT) {
    await btn(host, "Online-Duell erstellen").click();
    await host.locator(".roster .self").waitFor();
    assert.equal(
      await host.getByText("Lade jemanden ein", { exact: true }).count(),
      0,
    );
    assert.equal(await host.getByLabel("Dein Spielname").count(), 0);
    assert.equal(await host.getByLabel("Spielmodus").inputValue(), "Klassisch");
  } else {
    await btn(host, "Online spielen").click();
    await fits(host);
    const generated = await host.getByLabel("Dein Spielname").inputValue();
    assert.ok(generated);
    await host.getByLabel("Dein Spielname").fill("");
    await btn(host, "Raum erstellen").click();
    assert.ok((await host.locator(".roster").innerText()).includes(generated));
  }
  const code = await host.locator(".invite strong").innerText();
  assert.match(code, /^[A-Z2-9]{6}$/);
  assert.equal(new URL(host.url()).hash, "#spielen/raum/" + code);
  await host.locator(".invite svg").first().waitFor();
  await host.getByLabel("Spielmodus").selectOption(mode);
  await fits(host);
  if (process.env.DIRECT && process.env.DUEL_DELAY)
    await host.waitForTimeout(Number(process.env.DUEL_DELAY));
  phase("join");
  const guest = await mobile();
  if (process.env.DROP)
    await guest.addInitScript(() => {
      const Base = window.WebSocket;
      window.WebSocket = class extends Base {
        constructor(...args) {
          super(...args);
          if (this.url.endsWith("/rooms")) window.roomSocket = this;
        }
      };
    });
  if (process.env.MONITOR_PHASE) {
    await guest.goto(host.url());
    assert.equal(await guest.getByLabel("Raumcode").inputValue(), code);
  } else {
    await guest.goto(url + "#spielen/raum");
    const input = guest.getByLabel("Raumcode");
    await input.fill(host.url());
    assert.equal(await input.inputValue(), code);
    await input.fill(code.toLowerCase());
  }
  await guest.getByLabel("Dein Spielname").fill("Löwe!");
  assert.ok(await btn(guest, "Raum beitreten").isDisabled());
  await guest.getByLabel("Dein Spielname").fill("Löwe 7");
  if (process.env.SIGNAL_DROP) {
    await dropDirectory();
    assert.equal(await host.locator(".lobby-step").count(), 0);
    await host.locator(".lobby-step").waitFor({ timeout: 30000 });
    assert.equal(await host.locator(".invite strong").innerText(), code);
  }
  await btn(guest, "Raum beitreten").click();
  if (mode === "Turnier") {
    const third = await mobile();
    await third.addInitScript(
      (code) =>
        sessionStorage.setItem(
          "chessclue-room-" + code,
          JSON.stringify({ code, profile: { name: 1, icon: 0 } }),
        ),
      code,
    );
    await third.goto(host.url());
    await third.getByLabel("Dein Spielname").fill("Löwe 7");
    await btn(third, "Raum beitreten").click();
  }
  for (const p of pages) {
    await p
      .locator(".roster>div")
      .nth(pages.length - 1)
      .waitFor();
    await fits(p);
    phase("ready");
    await btn(p, "Ich bin bereit").click();
  }
  phase("start");
  await btn(host, "Spiel starten").click();
  for (let i = 0; i < 5; i++) {
    for (const p of pages) {
      phase("round");
      const id = await p.locator(".match [data-id]").getAttribute("data-id");
      const question = pool.find((e) => e.family === id);
      const wrong =
        ["g1", "f1", "e1", "d1", "c1", "b1", "a1", "h1"].find(
          (s) => !question.solutions.some((a) => a.startsWith(s)),
        ) ?? "a2";
      if (!i && p === host) {
        await p.locator(".match h2").waitFor();
        if (process.env.SIGNAL_DROP) {
          await dropDirectory();
          assert.equal(await p.locator(".online fieldset").isDisabled(), false);
        }
        const first = p.locator('.online [data-square="h1"]');
        const before = (await first.boundingBox()).x;
        await first.focus();
        const right =
          (await p.locator('.online [data-square="g1"]').boundingBox()).x >
          before;
        await p.keyboard.press(right ? "ArrowRight" : "ArrowLeft");
        assert.equal(
          await p
            .locator(".online .match")
            .evaluate((el) =>
              el.getRootNode().activeElement?.getAttribute("data-square"),
            ),
          "g1",
        );
        await p.locator('.online [data-square="' + wrong + '"]').focus();
        await p.keyboard.press("Enter");
      } else await p.locator('.online [data-square="' + wrong + '"]').click();
      if (mode === "Team" && (pages.indexOf(p) + i) % 2 === 1)
        await p.locator('.online [data-square="' + wrong + '"]').click();
      if (p === host) {
        await host.locator(".match").getByText("Antwort gesendet").waitFor();
        await guest
          .locator(
            '.progress-strip > div:first-child progress[value="' +
              (i + 1) +
              '"]',
          )
          .waitFor();
        assert.equal(await guest.getByText(/Lösung ·/).count(), 0);
        for (const player of [host, guest])
          assert.equal(
            await player
              .locator(".pool-question .right, .pool-question .wrong")
              .count(),
            0,
          );
        if (i === 1 && process.env.DROP) {
          await guest.evaluate(() => window.roomSocket.close());
          await guest.getByText(/Verbindung unterbrochen/).waitFor();
          await guest.getByText("Verbunden", { exact: true }).waitFor();
          await host.locator(".match").getByText("Antwort gesendet").waitFor();
        }
        if (!i && process.env.RELOAD) {
          phase("reconnect");
          await guest.reload();
          await guest.locator(".match").waitFor();
        }
      }
    }
    for (const p of pages) {
      await p.getByText(/Lösung ·/).waitFor();
      await p.locator(".pool-result .answer-token.right").first().waitFor();
      await fits(p);
      await btn(
        p,
        i === 4 || (mode === "Überleben" && i === 2) ? "Ergebnis" : "Weiter",
      ).click();
    }
    if (mode === "Überleben" && i === 2) break;
  }
  for (const p of pages) {
    phase("ranking");
    await p.locator(".results").waitFor();
    const rows = p
      .getByRole("table", { name: "Rangliste" })
      .locator("tbody tr");
    assert.equal(await rows.count(), pages.length);
    assert.ok((await rows.nth(1).innerText()).includes("Löwe 7"));
    if (mode === "Turnier")
      assert.ok((await rows.nth(2).innerText()).includes("Löwe 7 2"));
    assert.deepEqual(
      await rows.locator("td:first-child").allTextContents(),
      pages.map(() => "1."),
    );
    await fits(p);
    await btn(p, "Revanche").click();
  }
  phase("rematch");
  for (const p of pages) await p.locator(".match").waitFor();
  if (process.env.RELAY_ONLY)
    for (const p of pages)
      assert.equal(await p.evaluate(() => window.relaySeen), true);
  assert.deepEqual(errors, []);
  console.log(mode, "OK", pages.length);
} finally {
  if (!process.env.MONITOR_PHASE)
    for (const p of pages)
      console.log(
        (
          await p
            .locator("#spielen")
            .innerText()
            .catch(() => "")
        ).slice(0, 240),
      );
  await browser.close();
}
