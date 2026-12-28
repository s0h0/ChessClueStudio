import { chromium } from "playwright";
import assert from "node:assert/strict";
if (!process.env.LEGACY_HOST_URL) {
  process.env.DIRECT = "1";
  process.env.ROOM_URL = process.env.DUEL_URL || "http://127.0.0.1:4176/spiel/";
  if (process.env.DUEL_DROP) process.env.SIGNAL_DROP = "1";
  await import("./check-rooms.mjs");
  process.exit(0);
}
const b = await chromium.launch();
const url = process.env.DUEL_URL || "http://127.0.0.1:4176/spiel/";
const pages = [
  await b.newPage({ viewport: { width: 360, height: 800 } }),
  await b.newPage(),
];
const [a, c] = pages;
for (const p of pages) {
  p.setDefaultTimeout(28000);
  p.on("pageerror", (e) => console.log(e.message.slice(0, 120)));
  p.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(0, 110));
  });
}
try {
  // Reject the first offer on the host. PeerJS reports this at peer level.
  if (process.env.DUEL_RETRY) {
    await a.addInitScript(() => {
      const rtc = RTCPeerConnection.prototype;
      const original = rtc.setRemoteDescription;
      rtc.setRemoteDescription = function () {
        rtc.setRemoteDescription = original;
        return Promise.reject(new Error("Simulated negotiation failure"));
      };
    });
  }
  if (process.env.DUEL_DROP) {
    await a.addInitScript(() => {
      const Socket = window.WebSocket;
      window.WebSocket = class extends Socket {
        constructor(...args) {
          super(...args);
          if (String(args[0]).includes("peerjs")) window.signalSocket = this;
        }
      };
    });
  }
  await a.goto(process.env.LEGACY_HOST_URL + "#spielen");
  await a
    .getByRole("button", { name: "Online-Duell erstellen", exact: true })
    .click();
  const invitation = await a.getByLabel("Einladungslink").inputValue();
  if (process.env.DUEL_DELAY)
    await a.waitForTimeout(Number(process.env.DUEL_DELAY));
  if (process.env.DUEL_DROP) {
    await a.evaluate(() => window.signalSocket.close());
    await a.waitForTimeout(300);
    assert.equal(await a.getByLabel("Einladungslink").inputValue(), invitation);
  }
  await c.goto(url + new URL(invitation).hash);
  await c.getByText("Duell beitreten").click();
  if (process.env.DUEL_RETRY) {
    // A negotiation failure now triggers automatic recovery.
    assert.equal(await a.getByLabel("Einladungslink").inputValue(), invitation);
  }
  for (const p of pages) await p.locator(".match").waitFor();
  console.log("connected");
  for (let i = 0; i < 5; i++) {
    assert.equal(
      await a.locator(".match h2").innerText(),
      await c.locator(".match h2").innerText(),
    );
    for (const p of pages) {
      await p.locator('.arena [aria-label^="a1 "]').click();
      if (p === a) {
        await p.getByText(/Antwort gesendet/).waitFor();
        await c
          .locator(".peer-progress progress[value='" + (i + 1) + "']")
          .waitFor();
      }
    }
    for (const p of pages) {
      await p.getByText(/Gegenüber hat/).waitFor();
      await p
        .getByRole("button", {
          name: i === 4 ? "Ergebnis" : "Weiter",
          exact: true,
        })
        .click();
    }
    console.log("round", i + 1);
  }
  for (const p of pages)
    await p.getByText("Unentschieden", { exact: true }).waitFor();
  console.log("completed");
} finally {
  for (const p of pages)
    console.log(
      (
        await p
          .locator("#spielen")
          .innerText({ timeout: 1000 })
          .catch(() => "")
      ).slice(0, 112),
    );
  await b.close();
}
