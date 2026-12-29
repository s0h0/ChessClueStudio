import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = process.env.ROOM_URL || "http://127.0.0.1:4302/spiel/";
const browser = await chromium.launch();
const pages = [],
  errors = [];
async function mobile() {
  const p = await browser.newPage({ viewport: { width: 360, height: 740 } });
  p.setDefaultTimeout(40000);
  p.on("pageerror", (e) => errors.push(e.name));
  return p;
}
const button = (p, name) => p.getByRole("button", { name, exact: true });
const all = (fn) => Promise.all(pages.map(fn));
try {
  const host = await mobile();
  pages.push(host);
  await host.goto(url + "#spielen");
  await button(host, "Online-Duell erstellen").click();
  await host.locator(".invite strong").waitFor();
  const invite = host.url();
  const join = async (i) => {
    const guest = await mobile();
    await guest.goto(invite);
    await guest.getByLabel("Dein Spielname").fill("Testfuchs " + i);
    await button(guest, "Raum beitreten").click();
    return guest;
  };
  for (let i = 2; i <= 12; i++) {
    pages.push(await join(i));
    await host
      .locator(".roster >div")
      .nth(i - 1)
      .waitFor();
  }
  console.log("12 profiles connected");
  const extra = await join(13);
  await extra.getByText("Der Raum ist voll.", { exact: true }).waitFor();
  await extra.close();
  console.log("13th rejected");
  await all(async (p) => {
    await p.locator(".roster >div").nth(11).waitFor();
    assert.equal(await p.locator(".roster>div").count(), 12);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  });
  if (process.env.SHOTS)
    await host.screenshot({ path: "/workspace/lobby12.png" });
  await all((p) => button(p, "Ich bin bereit").click());
  await button(host, "Spiel starten").click();
  for (let i = 1; i <= 5; i++) {
    const answer = (p) => p.locator('.match [data-square="a1"]').click();
    await Promise.all(pages.slice(0, 11).map(answer));
    const last = pages[11];
    await last.getByText("11 von 12 haben geantwortet").waitFor();
    assert.equal(await last.getByText(/Lösung ·/).count(), 0);
    if (i === 1) {
      if (process.env.SHOTS)
        await last.screenshot({ path: "/workspace/game12.png" });
      await last.reload();
      await last.getByText("11 von 12 haben geantwortet").waitFor();
      console.log("12th rejoined");
    }
    await answer(last);
    await all((p) => button(p, i === 5 ? "Ergebnis" : "Weiter").click());
    console.log("round", i);
  }
  await all(async (p) => {
    await p.locator(".leaderboard tbody tr").nth(11).waitFor();
    assert.equal(await p.locator(".leaderboard tbody tr").count(), 12);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  });
  await all((p) => button(p, "Revanche").click());
  await all((p) => p.locator(".match").waitFor());
  assert.deepEqual(errors, []);
  console.log("12 results and rematch OK");
} catch (e) {
  for (const p of pages)
    console.log(
      (
        await p
          .locator("#spielen")
          .innerText({ timeout: 500 })
          .catch(() => "")
      ).slice(0, 98),
    );
  throw e;
} finally {
  await browser.close();
}
