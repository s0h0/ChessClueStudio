import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = process.env.ROOM_URL || "http://127.0.0.1:4177/spiel/";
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
  p.setDefaultTimeout(14000);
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
  await host.goto(url + "#spielen");
  await btn(host, "Online spielen").click();
  await fits(host);
  await btn(host, "Raum erstellen").click();
  const code = await host.locator(".invite strong").innerText();
  assert.match(code, /^[A-Z2-9]{6}$/);
  await host.locator(".invite svg").first().waitFor();
  await host.getByLabel("Spielmodus").selectOption(mode);
  await fits(host);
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
  await guest.goto(url + "#spielen/raum");
  await guest.getByLabel("Raumcode").fill(code.toLowerCase());
  await btn(guest, "Raum beitreten").click();
  if (mode === "Turnier") {
    const third = await mobile();
    await third.goto(host.url());
    await btn(third, "Raum beitreten").click();
  }
  for (const p of pages) {
    await p
      .locator(".roster>div")
      .nth(pages.length - 1)
      .waitFor();
    await fits(p);
    await btn(p, "Ich bin bereit").click();
  }
  await btn(host, "Spiel starten").click();
  for (let i = 0; i < 5; i++) {
    for (const p of pages) {
      if (!i && p === host) {
        await p.locator(".match h2").waitFor();
        await p.locator('[data-cell="63"]').focus();
        await p.keyboard.press("ArrowRight");
        assert.equal(
          await p.evaluate(() =>
            document.activeElement.getAttribute("data-cell"),
          ),
          "62",
        );
        await p.keyboard.press("Enter");
        await p.keyboard.press("Tab");
        assert.equal(
          await p.evaluate(() => document.activeElement.innerText),
          "g1 bestätigen",
        );
      }
      await p.locator('.online [aria-label^="a1 "]').click();
      await btn(p, "a1 bestätigen").click();
      if (p === host) {
        await btn(host, "Antwort gesendet").waitFor();
        assert.equal(await guest.getByText(/Lösung ·/).count(), 0);
        if (i === 1 && process.env.DROP) {
          await guest.evaluate(() => window.roomSocket.close());
          await guest.getByText(/Verbindung unterbrochen/).waitFor();
          await guest.getByText("Verbunden", { exact: true }).waitFor();
          await btn(host, "Antwort gesendet").waitFor();
        }
        if (!i && process.env.RELOAD) {
          await guest.reload();
          await guest.locator(".match").waitFor();
        }
      }
    }
    for (const p of pages) {
      await p.getByText(/Lösung ·/).waitFor();
      await fits(p);
      await btn(
        p,
        i === 4 || (mode === "Überleben" && i === 2) ? "Ergebnis" : "Weiter",
      ).click();
    }
    if (mode === "Überleben" && i === 2) break;
  }
  for (const p of pages) {
    await p.locator(".results").waitFor();
    await fits(p);
    await btn(p, "Revanche").click();
  }
  for (const p of pages) await p.locator(".match").waitFor();
  if (process.env.RELAY_ONLY)
    for (const p of pages)
      assert.equal(await p.evaluate(() => window.relaySeen), true);
  assert.deepEqual(errors, []);
  console.log(mode, "OK", pages.length);
} finally {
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
