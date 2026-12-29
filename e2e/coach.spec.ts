import { test, expect } from "@playwright/test";
test("Studio coach preserves edits and offers hints and local play", async ({
  page,
}) => {
  await page.goto("./#studio");
  await page.getByText("New card", { exact: true }).first().click();
  const question = page.getByRole("textbox", { name: "Question", exact: true });
  await question.fill("Draft before training");
  await page.locator('#sections a[href="#coach"]').click();
  const coach = page.frameLocator(".studio-coach");
  await expect(coach.locator("#level")).toHaveValue("1");
  await expect(coach.locator("#mode")).toHaveValue("guided");
  await coach.locator("#mode").selectOption("lab");
  await coach.locator("#topic").selectOption("mate");
  await coach.locator("#start").click();
  await expect(coach.locator("#example")).toBeVisible();
  await expect(coach.locator("#hint")).toBeHidden();
  await expect(coach.locator("#arrows polyline")).toHaveCount(0);
  await coach.locator("#example").click();
  await expect(coach.locator("#hint")).toContainText("h5 → f7");
  for (const square of ["h5", "f7"])
    await coach.locator('[data-square="' + square + '"]').click();
  await expect(coach.locator("#comment")).toContainText("Gelöst");
  await coach.locator("#reset").click();
  await coach.locator("#mode").selectOption("free");
  await coach.locator("#level").selectOption("1");
  await coach.locator("#start").click();
  await expect(coach.locator("#engine")).toContainText("Stockfish 19", {
    timeout: 10000,
  });
  await coach.locator(".compose summary").click();
  await coach.locator("#question").fill("Was wäre mit e4?");
  await coach.locator("#question").press("Enter");
  await expect(coach.locator("#reply")).toContainText("e2 → e4");
  await expect(coach.locator("#mic")).toBeVisible();
  for (const square of ["e2", "e4"])
    await coach.locator('[data-square="' + square + '"]').click();
  await expect(coach.locator("#caption")).toContainText("Clue");
  await page.goBack();
  await expect(question).toHaveValue("Draft before training");
});
test("Coach deep link fits narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("./#coach");
  const coach = page.frameLocator(".studio-coach");
  await coach.locator("#start").click();
  await expect(coach.locator("#board button")).toHaveCount(64);
  await expect(coach.locator('#board button[tabindex="0"]')).toHaveCount(1);
  await coach.locator('[data-square="e2"]').press("ArrowUp");
  await expect(coach.locator('[data-square="e3"]')).toBeFocused();
  expect(
    await coach.locator("body").evaluate((el) => el.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("Black, resume, branch and stable timeline", async ({ page }) => {
  await page.goto("./coach/");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#side", "b");
  await page.selectOption("#pace", "100");
  await page.click("#start");
  await expect(page.locator("#board button").first()).toHaveAttribute(
    "data-square",
    "h1",
  );
  await expect(page.locator("#timeline button")).toHaveCount(1);
  await expect(page.locator("#status")).toContainText("Du bist am Zug");
  for (const s of ["e7", "e5"]) await page.click('[data-square="' + s + '"]');
  await expect(page.locator("#timeline button")).toHaveCount(3);
  await page.click("#back");
  await page.click("#branch");
  await expect(page.locator("#summary")).toContainText("Übungszweig");
  await page.click("#branch");
  await expect(page.locator("#timeline button")).toHaveCount(3);
  await page.reload();
  await page.click("#resume");
  await expect(page.locator("#timeline button")).toHaveCount(3);
});
test("Fork requires follow-up, transfer withholds hints", async ({ page }) => {
  await page.goto("./coach/");
  await page.selectOption("#mode", "tactics");
  await page.selectOption("#topic", "fork");
  await page.click("#start");
  await page.click("#example");
  await expect(page.locator("#hint")).toContainText("b5 → c7");
  for (const s of ["b5", "c7"]) await page.click('[data-square="' + s + '"]');
  await page.click("#example");
  await expect(page.locator("#hint")).toContainText("c7 → a8");
  for (const s of ["c7", "a8"]) await page.click('[data-square="' + s + '"]');
  await expect(page.locator("#caption")).toContainText("Mit Hilfe");
  await page.click("#reset");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#stage", "3");
  await page.click("#start");
  await expect(page.locator("#tip")).toBeDisabled();
  await page.click("#danger");
  await expect(page.locator("#reply")).toContainText("selbstständig");
  await expect(page.locator("#hint")).toBeHidden();
  await expect(page.locator("#arrows polyline")).toHaveCount(0);
});
test("Unassisted transfer does not reveal the next move in comments, chat or timeline", async ({
  page,
}) => {
  await page.goto("./coach/");
  await page.selectOption("#mode", "tactics");
  await page.selectOption("#topic", "fork");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#stage", "3");
  await page.selectOption("#help", "off");
  await page.selectOption("#pace", "100");
  await page.click("#start");
  await expect(page.locator("#status")).toContainText("Du bist am Zug");
  await expect(page.locator("#comment")).not.toContainText("Suche zwei Ziele");
  for (const s of ["f4", "e6"]) await page.click('[data-square="' + s + '"]');
  await expect(page.locator("#timeline button")).toHaveCount(2);
  await page.click("#why");
  for (const id of ["comment", "reply", "timeline"])
    await expect(page.locator("#" + id)).not.toContainText("c7");
  await expect(page.locator("#hint")).toBeHidden();
  await expect(page.locator("#example")).toBeHidden();
});
test("Coach profiles, opening warning, analysis and queued practice", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 740 });
  page.on("pageerror", (err) => console.log("app error", err.message));
  await page.goto("./coach/");
  const move = async (from: string, to: string) => {
    await expect(page.locator("#status")).toContainText("Du bist am Zug", {
      timeout: 12000,
    });
    for (const sq of [from, to])
      await page.locator('[data-square="' + sq + '"]').click();
  };
  await page.selectOption("#level", "3");
  await page.selectOption("#preset", "check");
  await expect(page.locator("#level")).toHaveValue("3");
  await page.click("#start");
  await expect(page.locator("#tip")).toBeDisabled();
  await expect(page.locator("#branch")).toBeDisabled();
  await page.click("#reset");
  await expect(page.locator("#level")).toHaveValue("1");
  await page.selectOption("#preset", "learn");
  await page.selectOption("#mode", "opening");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#pace", "100");
  await page.selectOption("#warning", "1");
  await page.setInputFiles("#importBook", {
    name: "Demo.pgn",
    mimeType: "application/x-chess-pgn",
    buffer: Buffer.from("1. f3 e5 2. g4 Qh4# *"),
  });
  await expect(page.locator("#opening")).toHaveValue("follow", {
    timeout: 10000,
  });
  page.once("dialog", dialog => dialog.accept());
  await page.click("#start");
  await move("f2", "f3");
  await move("g2", "g4");
  await expect(page.locator("#warningBox")).toBeVisible();
  await page.click("#again");
  await expect(page.locator("#timeline button")).toHaveCount(2);
  await move("g2", "g4");
  await page.click("#reasonButton");
  await expect(page.locator("#reason")).toContainText("matt");
  await page.click("#anyway");
  await expect(page.locator("#caption")).toContainText("Mit Hilfe");
  await page.click("#openResult");
  await expect(page.locator("#gameHeading")).toBeFocused();
  await expect(page.locator("#processing")).toContainText("fertig", {
    timeout: 12000,
  });
  await expect(page.locator("#profile")).toContainText("Matt abwehren", {
    timeout: 12000,
  });
  await expect(page.locator("#items")).toContainText("Matt abwehren");
  await expect(page.locator("#count-games")).toHaveText("1");
  await expect(page.locator("#count-moves")).toHaveText("2");
  await expect(page.locator("#breakdown")).toBeVisible();
  await expect(page.locator("#recommend")).toBeVisible();
  await expect(page.locator("#practiceFocus")).toContainText("verpasst");
  await expect(page.locator("#strength")).toContainText("noch keine");
  for (const width of [360, 1040]) {
    await page.setViewportSize({ width, height: 820 });
    const metric = page.locator("#count-moves");
    expect(
      await metric.evaluate((el) => {
        const box = el.getBoundingClientRect(),
          parent = el.parentElement!.getBoundingClientRect();
        return (
          box.left >= parent.left &&
          box.right <= parent.right &&
          box.top >= parent.top &&
          box.bottom <= parent.bottom
        );
      }),
    ).toBe(true);
    await page
      .locator(".report-panel")
      .screenshot({ path: info.outputPath("result-" + width + ".png") });
  }
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.locator("#count-average")).toHaveText("2");
  await expect(page.locator("#profile li")).toHaveCount(3);
  await page.goto("./#learn");
  await expect(page.locator('.learning-rounds [href="#coach/berichte"]')).toContainText("1");
  await expect(page.locator(".analysis-invite")).toHaveCount(0);
  await page.goto("./coach/#analyse");
  await page.click("#diagnostic");
  await page.click("#finish");
  await page.locator("#profile button").first().click();
  await expect(page.locator("#goal")).toContainText("Matt");
  await page.click("#reset");
  await expect(page.locator("#resume")).toBeHidden();
  await expect(page.locator("#slot")).toBeHidden();
  await page.click("#diagnostic");
  await expect(page.locator("#goal")).toContainText("0 / 10");
  await page.click("#finish");
  await expect(page.locator("#count-games")).toHaveText("1");
  const id = await page.locator("#learner").inputValue();
  page.once("dialog", (d) => d.accept("Mia"));
  await page.click("#profiles > summary");
  await page.click("#newLearner");
  await expect(page.locator("#who")).toHaveText("Mia");
  await expect(page.locator("#count-games")).toHaveText("0");
  await expect(page.locator("#items article")).toHaveCount(0);
  await page.reload();
  await expect(page.locator("#who")).toHaveText("Mia");
  await page.click("#profiles > summary");
  await page.selectOption("#learner", id);
  await expect(page.locator("#latest")).toContainText("Matt abwehren");
  page.once("dialog", (dialog) => dialog.accept());
  await expect(page.locator("#retry")).toBeHidden();
  await page.goto("./coach/");
  await page.reload();
  await expect(page.locator("#resumeAnalysis")).toBeVisible();
  await expect(page.locator("#resume")).toBeVisible();
  await page.click("#retry");
  await expect(page.locator("#goal")).toContainText("Matt");
});
test("Stale tabs cannot overwrite another learner save twice", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  for (const tab of [page, other]) {
    await tab.goto("./coach/");
    await expect(tab.locator("#setup")).not.toHaveAttribute("inert", "");
  }
  await page.selectOption("#mode", "tactics");
  await page.selectOption("#topic", "fork");
  await page.click("#start");
  await expect(page.locator("#example")).toBeVisible();
  await other.selectOption("#mode", "free");
  await other.click("#start");
  await expect(other.locator("#notice")).toContainText("anderen Tab");
  await other.click("#reset");
  other.once("dialog", dialog => dialog.accept());
  await other.click("#start");
  await expect(other.locator("#engine")).toContainText("Stockfish");
  await page.reload();
  await page.click("#resume");
  await expect(page.locator("#goal")).toContainText("zweite Figur");
});

test("Coach analysis shortcut, reports and challenge XP", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("./#coach/berichte");
  const frame = page.frameLocator(".studio-coach");
  const el = (id: string) => frame.locator("#" + id);
  await expect(el("reportHeading")).toBeVisible();
  await expect(el("latest")).toContainText("Noch keine");
  await expect(el("rankTitle")).toHaveText("Brettentdecker");
  await expect(el("newAnalysis")).toHaveCount(0);
  await expect(el("strength")).toContainText("zu wenige");
  await page.goto("./#analysepartie");
  await expect(page).toHaveURL(/#analysepartie$/);
  await el("diagnostic").click();
  await expect(el("goal")).toContainText("0 / 10");
  await el("reset").click();
  await el("showReports").click();
  await expect(el("reportHeading")).toBeFocused();
  await page.goto("./#coach");
  await expect(el("diagnostic")).toBeHidden();
  await expect(el("start")).toContainText("Start Coach");
  await el("mode").selectOption("lab");
  for (const first of [true, false]) {
    await el("topic").selectOption("mate");
    await el("start").click();
    await expect(el("status")).toContainText("Du bist am Zug");
    for (const s of ["h5", "f7"])
      await frame.locator('[data-square="' + s + '"]').click();
    await expect(el("review")).toContainText(first ? "+5 XP" : "schon XP");
    await el("reset").click();
    await expect(el("xp")).toContainText("5 Coach-XP");
  }
  await page.goto("./#learn");
  await expect(page.locator(".trail-score")).toContainText("5 XP");
});

test("Dashboard from learning and toolbar XP", async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./#learn");
  await expect(page.locator(".trail-go")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".day-card")).toContainText("Tagesaufgabe");
  await expect(page.locator(".trail-go progress")).toHaveAttribute("value","0");
  await page.screenshot({ path: info.outputPath("learn.png") });
  await page.locator(".analysis-invite").click();
  await expect(page).toHaveURL(/#analysepartie$/);
  const frame = page.frameLocator(".studio-coach");
  const el = (id: string) => frame.locator("#" + id);
  await expect(el("count-games")).toHaveText("0");
  await expect(el("mode")).toBeHidden();
  for (const id of ["side","level","preset","xp","resume","retry","slot"])
    await expect(el(id)).toBeHidden();
  expect(
    await frame.locator("body").evaluate((b) => b.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 1280, height: 860 });
  await expect(page.locator("#sections > a").nth(1)).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(frame.locator(".quick")).toContainText("Mindestens 10");
  await page.screenshot({ path: info.outputPath("analysis.png") });
  await el("diagnostic").click();
  await expect(el("goal")).toContainText("0 / 10");
  await expect(page.locator('#sections [href="#regeln"]')).toHaveCount(0);
  await page.locator('#sections [href="#coach"]').click();
  await expect(el("start")).toBeVisible();
  await page.screenshot({path:info.outputPath("coach.png")});
  await expect(el("resumeAnalysis")).toBeVisible();
  await el("resumeAnalysis").click();
  await expect(el("goal")).toContainText("0 / 10");
  await el("reset").click();
  await el("mode").selectOption("lab");
  await el("topic").selectOption("mate");
  await el("start").click();
  await expect(el("status")).toContainText("Du bist am Zug");
  for (const square of ["h5", "f7"])
    await frame.locator('[data-square="' + square + '"]').click();
  await expect(page.locator(".toolbar-xp")).toContainText("5 XP");
  const other = await page.context().newPage();
  await other.goto("./#analysepartie");
  await expect(other.locator(".toolbar-xp")).toContainText("5 XP");
  other.once("dialog", (dialog) => dialog.accept("Ben"));
  await other.frameLocator(".studio-coach").locator("#profiles > summary").click();
  await other.frameLocator(".studio-coach").locator("#newLearner").click();
  await expect(other.locator(".toolbar-xp")).toContainText("0 XP");
  await page.bringToFront();
  await el("reset").click();
  await expect(el("xp")).toContainText("5 Coach-XP");
  await expect(page.locator(".toolbar-xp")).toContainText("5 XP");
  await other.close();
});

test("Analysis game continues beyond ten and the cockpit replays the saved game", async ({
  page,
}, info) => {
  test.setTimeout(90000);
  await page.goto("./coach/");
  await expect(page.locator(".guide")).toBeVisible();
  await page.selectOption("#mode", "opening");
  await page.locator("#setup summary").first().click();
  await page.selectOption("#pace", "100");
  await page.selectOption("#length", "10");
  await page.selectOption("#depth", "20");
  await page.setInputFiles("#importBook", {
    name: "Eleven.pgn",
    mimeType: "application/x-chess-pgn",
    buffer: Buffer.from(
      "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 d6 6. Nc3 O-O 7. Be3 Bb6 8. Qd2 h6 9. a3 a6 10. b4 Ba7 11. Nd5 *",
    ),
  });
  await expect(page.locator("#opening")).toHaveValue("follow");
  await page.click("#start");
  await expect(page.locator("#finish")).toContainText("pausieren");
  const line = "e2e4 g1f3 f1c4 e1g1 d2d3 b1c3 c1e3 d1d2 a2a3 b2b4 c3d5".split(
    " ",
  );
  for (let i = 0; i < 11; i++) {
    await expect(page.locator("#status")).toHaveText(/Du bist am Zug|Schach!/, {
      timeout: 12000,
    });
    if (i === 10)
      await expect(page.locator("#finish")).toContainText("auswerten");
    for (const square of [line[i].slice(0, 2), line[i].slice(2)])
      await page.locator('[data-square="' + square + '"]').click();
    await expect(page.locator("#timeline button").nth(i * 2)).toContainText("Du ·");
    if (i === 0) {
      await page.click("#finish");
      await expect(page.locator("#count-games")).toHaveText("0");
      await page.click("#resume");
    }
  }
  await page.click("#finish");
  await page.click("#openResult");
  await expect(page.locator("#count-moves")).toHaveText("11", {
    timeout: 30000,
  });
  await expect(page.locator("#latest .mini-board > span")).toHaveCount(64);
  await expect(page.locator("#latest")).toContainText("kein Spielergebnis");
  await page
    .locator(".single-report")
    .screenshot({ path: info.outputPath("game.png") });
  await page.getByRole("button", { name: "Vorherige Stellung" }).click();
  const value = Number(await page.locator(".scrub input").inputValue());
  expect(value).toBeGreaterThanOrEqual(20);
  await page.click("#toProfile");
  await page.locator(".columns button").first().click();
  await expect(page.locator("#gameHeading")).toBeFocused();
  await expect(page.locator("#count-games")).toHaveText("1");
});

test("Daily practice stays due until an answer is saved", async ({ page }) => {
  await page.goto("./#learn");
  const other = await page.context().newPage();
  await other.goto("./#learn");
  await expect(other.locator(".day-card")).toBeVisible();
  const daily = page.getByRole("button", { name: /Tagesaufgabe/ });
  await daily.click();
  await expect(page.locator(".lesson")).toBeVisible();
  await page.reload();
  await daily.click();
  await page.locator('.lesson [data-square="b8"]').click();
  await expect(page.locator(".lesson progress")).toHaveAttribute("value", "1");
  await page.reload();
  await expect(page.locator(".trail-go")).toBeVisible();
  await expect(daily).toHaveCount(0);
  await expect(other.locator(".day-card")).toHaveCount(0);
  page.once("dialog", dialog => dialog.accept());
  await page.getByText("Fortschritt zurücksetzen", {exact:true}).click();
  await expect(other.locator(".day-card")).toBeVisible();
  await other.close();
});
