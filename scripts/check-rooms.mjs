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
      await p.locator('.online [aria-label^="a1 "]').click();
      await btn(p, "a1 bestätigen").click();
      if (p === host) {
        await btn(host, "Antwort gesendet").waitFor();
        assert.equal(await guest.getByText(/Lösung ·/).count(), 0);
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
