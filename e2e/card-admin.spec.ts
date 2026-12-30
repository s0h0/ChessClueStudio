import { test, expect } from "@playwright/test";

test("admin pairs both sides, filters and navigates within the deck", async ({
  page,
}) => {
  await page.goto("/#admin");
  const count = page.locator(".review-pager b");
  const deck = page.getByLabel("Deck", { exact: true });
  const goal = page.getByLabel("Lernziel", { exact: true });
  const prev = page.getByRole("button", { name: "Zurück" });
  const next = page.getByRole("button", { name: "Weiter" });
  await expect(count).toHaveText("1 von 478");
  await expect(page.locator("figcaption")).toHaveText([
    "Vorderseite",
    "Rückseite",
  ]);
  const faces = page.locator(".proof-card");
  await expect(faces.first()).toContainText("Spielregeln");
  await expect(faces.last()).toContainText("Meisterstern");
  await deck.selectOption("mini-02");
  await expect(count).toHaveText("1 von 35");
  await goal.selectOption("Abschluss");
  await expect(count).toHaveText("1 von 4");
  await expect(prev).toBeDisabled();
  await next.click();
  await expect(count).toHaveText("2 von 4");
  await page.keyboard.press("ArrowRight");
  await next.click();
  await expect(next).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await prev.click();
  await expect(count).toHaveText("2 von 4");
  await deck.selectOption("mini-03");
  await expect(goal).toHaveValue("");
  await expect(count).toHaveText("1 von 83");
  await page.setViewportSize({ width: 390, height: 840 });
  const [a, b] = await faces.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect()),
  );
  expect(a.top).toBeCloseTo(b.top);
  expect(a.right).toBeLessThan(b.left);
  expect(b.right).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Rückseite vergrößern" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(
    await dialog.locator(".proof-card").evaluate((el) => el.clientWidth),
  ).toBeGreaterThan(330);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(count).toHaveText("1 von 83");
});

test("Deck 01 shows 32 exercises and a one-point imagination card", async ({
  page,
}) => {
  await page.goto("/#admin");
  await page.getByLabel("Deck", { exact: true }).selectOption("mini-01");
  const faces = page.locator("button.proof-card");
  await expect(faces).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByRole("button", { name: "Weiter" }).click();
  for (let i = 1; i <= 32; i++) {
    await expect(page.locator(".review-pager b")).toHaveText(
      (i >= 17 ? i + 3 : i + 2) + " von 35",
    );
    await expect(page.locator(".review-pair .warn")).toHaveCount(0);
    await expect(
      faces.last().locator('text[text-decoration="underline"]'),
    ).toHaveCount(0);
    const color = i === 5 ? "#c45100" : i === 29 ? "#1465dc" : "#087044";
    await expect(
      faces
        .last()
        .locator(
          `[data-centered] text[fill="${color}"][font-family="StudioTitle"]`,
        )
        .first(),
    ).toBeVisible();
    if (i === 5 || i === 21)
      await expect(faces.first().locator("[data-print-hint]")).toHaveCount(1);
    if (i === 11)
      await expect(faces.first().locator('rect[stroke="#ffda38"]')).toHaveCount(
        2,
      );
    if (i === 1)
      await expect(
        faces.first().locator('rect[stroke="#1465dc"][stroke-dasharray]'),
      ).toHaveCount(1);
    if (i === 5 || i === 29) {
      const boards = faces.first().locator("[data-board-mm]");
      await expect(boards).toHaveCount(2);
      await expect(
        faces
          .last()
          .locator("[data-board-mm]")
          .nth(i === 5 ? 1 : 0)
          .locator(':scope > rect[stroke="#087044"]'),
      ).toHaveCount(1);
      const colours = await boards.evaluateAll((nodes) =>
        nodes.map((n) =>
          n.querySelector("rect[width='1']")?.getAttribute("fill"),
        ),
      );
      expect(colours[0]).toBeTruthy();
      expect(colours[0]).not.toBe(colours[1]);
    }
    if (i === 17) {
      await expect(faces.first().locator("[data-to] text")).toHaveText([
        "A",
        "B",
        "C",
      ]);
    }
    const next = page.getByRole("button", { name: "Weiter" });
    if (i < 32) await next.click();
    if (i === 16) {
      await expect(page.locator(".review-pager b")).toHaveText("19 von 35");
      await expect(faces.first()).toContainText("Traumschachbrett");
      await expect(faces.first()).toContainText(/1\s*Punkt/);
      await expect(faces.last()).toContainText("Bonbons");
      await expect(
        faces.last().locator('[data-side="inspiration"]'),
      ).toHaveCount(1);
      await expect(
        faces.last().locator('image[href^="data:image/jpeg"]'),
      ).toHaveCount(1);
      await expect(page.locator(".review-pair .warn")).toHaveCount(0);
      await next.click();
    }
  }
});

test("every mini-deck has a rules insert and its own middle illustration", async ({
  page,
}) => {
  await page.goto("/#admin");
  const deck = page.getByLabel("Deck", { exact: true });
  const goal = page.getByLabel("Lernziel", { exact: true });
  for (let n = 1; n <= 10; n++) {
    await deck.selectOption("mini-" + String(n).padStart(2, "0"));
    await expect(page.locator('[data-side="rules"]')).toHaveCount(2);
    await expect(
      page.locator('svg:has([data-side="rules"])').first(),
    ).toHaveAccessibleDescription(
      /Ein Deck reicht für alle.*letzten vier Karten für den Abschlusstest beiseite[\s\S]*Mischt[\s\S]*Richtig.*1 Punkt.*Glühbirnen zählen nur/,
    );
    await expect(
      page.locator('[data-side="rules"][data-format="A6"] image'),
    ).toHaveCount(2);
    await expect(
      page.locator('svg:has([data-side="rules"])').last(),
    ).toHaveAccessibleDescription(
      /Spielmodi[\s\S]*Wettkampf[\s\S]*Teamspiel[\s\S]*Gemeinsam[\s\S]*Solo[\s\S]*Lernmodus[\s\S]*Fantasiekarte[\s\S]*Abschlusstest/,
    );
    await expect(page.locator(".review-pair .warn")).toHaveCount(0);
    await page.getByRole("button", { name: "Weiter" }).click();
    const art = page.locator('[data-side="story"][data-format="A6"] image');
    await expect(art).toHaveCount(2);
    await expect(page.locator("button.proof-card").first()).toHaveAccessibleDescription(/Wo ist die Krone.*Turm.*Läufer.*Dame/);
    await expect(page.locator("button.proof-card").last()).toHaveAccessibleDescription(/König.*Springer.*Bauer.*Schlagen/);
    await expect(page.getByText("Geschichtenkarte A6 · PDF")).toHaveAttribute("href", "./ChessClue-Geschichtenkarte-A6.pdf");
    await goal.selectOption("Fantasiekarte");
    await expect(page.locator(".review-pager b")).toHaveText("1 von 1");
    await expect(page.locator('[data-side="inspiration"]')).toHaveCount(1);
    await expect(page.locator(".review-pair .warn")).toHaveCount(0);
    await goal.selectOption("Abschluss");
    await expect(page.locator(".review-pager b")).toHaveText("1 von 4");
  }
});

test("Deck 03 describes the pieces and both target squares before revealing the move", async ({
  page,
}) => {
  await page.goto("/#admin");
  await page.getByLabel("Deck", { exact: true }).selectOption("mini-03");
  await page.getByLabel("Lernziel", { exact: true }).selectOption("Abschluss");
  const front = page.getByRole("button", { name: "Vorderseite vergrößern" });
  const back = page.getByRole("button", { name: "Rückseite vergrößern" });
  await expect(front).toHaveAccessibleDescription(
    /Turm, weiß auf b2.*Gelb markiert sind b7, f6/,
  );
  await expect(front).not.toHaveAccessibleDescription(/Turm und Läufer erreichen b7/);
  await expect(back).toHaveAccessibleDescription(
    /Turm und Läufer erreichen b7 und f6.*Turm, weiß auf b7.*Läufer, weiß auf f6/,
  );
  await expect(front.locator("[data-print-hint]")).toHaveCount(0);
});

test("Deck 03 pairs pictures, movement diagrams and values without revealing the key", async ({
  page,
}) => {
  await page.goto("/#admin");
  await page.getByLabel("Deck", { exact: true }).selectOption("mini-03");
  const next = page.getByRole("button", { name: "Weiter" });
  const faces = page.locator("button.proof-card");
  await expect(page.locator(".review-pager b")).toHaveText("1 von 83");
  await page.evaluate(() => document.fonts.ready);
  await next.click(); // story insert
  const modes: string[] = [];
  for (let n = 1; n <= 81; n++) {
    await next.click();
    await expect(page.locator(".review-pair .warn")).toHaveCount(0);
    const front = faces.first(),
      back = faces.last();
    if (n === 41)
      await expect(back.locator("[data-side=inspiration]")).toHaveCount(1);
    const panel = front.locator("[data-match]");
    if (await panel.count()) {
      const mode = (await panel.getAttribute("data-match"))!;
      modes.push(mode);
      await expect(back.locator("[data-match]")).toHaveAttribute(
        "data-match",
        mode,
      );
      await expect(front).not.toHaveAccessibleDescription(/1[A-E], 2[A-E]/);
      await expect(back).toHaveAccessibleDescription(/1[A-E], 2[A-E]/);
      if (mode === "footprints") {
        await expect(panel.locator("[data-print-square]")).toHaveCount(24);
        await expect(front).toHaveAccessibleDescription(/Von der Mitte erreichbar/);
        await expect(back).toContainText(/1B,\s*2C,\s*3A/);
      }
    }
    if ([1, 10, 18, 27, 36, 48].includes(n)) {
      for (const face of [front, back]) {
        const board = face.locator("[data-cutout='5']");
        await expect(
          board.locator(":scope > g > rect[width='1'][height='1']"),
        ).toHaveCount(25);
        await expect(board.locator("text")).toHaveCount(0);
      }
    }
    if (n === 20)
      await expect(front.locator("[data-token=candy]")).toHaveCount(3);
    if (n === 74)
      await expect(front.locator("[data-token=star]")).toHaveCount(1);
    if (n === 45)
      await expect(front).toHaveAccessibleDescription(/Pfeil d1 – c3/);
    if (n >= 78)
      await expect(front.locator("[data-print-hint]")).toHaveCount(0);
  }
  expect(modes).toEqual([
    "names",
    "directions",
    "footprints",
    "values",
    "rules",
    "rules",
  ]);
});

test("Deck 04 introduces check, paired positions and special moves before the test", async ({
  page,
}) => {
  await page.goto("/#admin");
  await page.getByLabel("Deck", { exact: true }).selectOption("mini-04");
  await page.evaluate(() => document.fonts.ready);
  const next = page.getByRole("button", { name: "Weiter" });
  const faces = page.locator("button.proof-card");
  await expect(page.locator(".review-pager b")).toHaveText("1 von 51");
  await next.click();
  await expect(faces.first().locator('[data-side="story"]')).toHaveCount(1);
  for (let n = 1; n <= 49; n++) {
    await next.click();
    await expect(page.locator(".review-pair .warn")).toHaveCount(0);
    const front = faces.first();
    if (n === 25) {
      await expect(faces.last().locator("[data-side=inspiration]")).toHaveCount(
        1,
      );
      continue;
    }
    const task = n > 25 ? n - 1 : n;
    if (task <= 3) {
      await expect(front.locator('[data-cutout="5"]')).toHaveCount(1);
      await expect(front.locator('[data-cutout="5"] text')).toHaveCount(0);
    }
    if (task === 1)
      await expect(front).toHaveAccessibleDescription(
        /freie Bahn.*in Gefahr.*greift er ihn an/,
      );
    if (task === 10)
      await expect(front.locator('[data-cutout="5"]')).toHaveCount(2);
    if (task === 19)
      await expect(faces.last()).toHaveAccessibleDescription(/B.*Patt/);
    if (task === 33)
      await expect(front).toHaveAccessibleDescription(
        /Doppelschritt.*übersprungene/,
      );
    if (task > 44)
      await expect(front.locator("[data-print-hint]")).toHaveCount(0);
  }
  await expect(next).toBeDisabled();
});

test("Deck 05 shows the gate, the recapture and four unaided tasks", async ({
  page,
}) => {
  await page.goto("/#admin");
  await page.getByLabel("Deck", { exact: true }).selectOption("mini-05");
  const next = page.getByRole("button", { name: "Weiter" });
  const faces = page.locator("button.proof-card");
  await expect(page.locator(".review-pager b")).toHaveText("1 von 51");
  await next.click();
  await next.click();
  await expect(faces.first()).toHaveAccessibleDescription(
    /Wache am Burgtor.*in Gefahr.*greift er an/,
  );
  await expect(faces.first().locator('[data-cutout="5"]')).toHaveCount(1);
  const goal = page.getByLabel("Lernziel", { exact: true });
  await goal.selectOption({ label: "So schlagen Bauern" });
  for (let i = 0; i < 3; i++) await next.click();
  await expect(faces.last()).toHaveAccessibleDescription(/d3.*zurück.*e4/);
  await goal.selectOption({ label: "Drei Wege zur Rettung" });
  await next.click();
  await next.click();
  await expect(faces.first().locator("[data-scene]")).toHaveCount(3);
  await next.click();
  await expect(faces.first()).toHaveAccessibleDescription(/Dame in Gefahr|Dame ist in Gefahr/);
  await expect(faces.first().locator("[data-print-hint]")).toHaveCount(0);
  await expect(faces.first().locator("[data-bulb]")).toHaveCount(5);
  await expect(faces.first()).toHaveAccessibleDescription(/1 Spielpunkt.*5 Übungssterne/);
  await goal.selectOption({ label: "Abschluss" });
  for (let i = 1; i <= 4; i++) {
    await expect(page.locator(".review-pager b")).toHaveText(i + " von 4");
    await expect(faces.first().locator("[data-print-hint]")).toHaveCount(0);
    await expect(faces.first().locator("[data-bulb]")).toHaveCount(0);
    await expect(faces.first()).toHaveAccessibleDescription(/Abschlusstest · 1 Treffer/);
    if (i < 4) await next.click();
  }
  await expect(faces.last()).toHaveAccessibleDescription(/b6.*f5.*c2/);
});

test("Deck 06 follows the two targets from cutout to unaided combination", async ({ page }) => {
  await page.goto("/#admin");
  await page.getByLabel("Deck", { exact: true }).selectOption("mini-06");
  const next = page.getByRole("button", { name: "Weiter" });
  const faces = page.locator("button.proof-card");
  await next.click();
  await next.click();
  await expect(faces.first().locator('[data-cutout="5"]')).toHaveCount(1);
  await expect(faces.last()).toHaveAccessibleDescription(/beide Türme/);
  const goal = page.getByLabel("Lernziel", { exact: true });
  await goal.selectOption({ label: "Kombinationen" });
  await expect(faces.first()).toHaveAccessibleDescription(/Wohin muss der Springer/);
  await next.click();
  await expect(faces.first()).toHaveAccessibleDescription(/Darf er nach d8/);
  await next.click();
  await expect(faces.last()).toHaveAccessibleDescription(/Ich ziehe. Du ziehst/);
  await goal.selectOption({ label: "Abschluss" });
  for (let i = 0; i < 3; i++) await next.click();
  await expect(faces.first().locator("[data-print-hint]")).toHaveCount(0);
  await expect(faces.last()).toHaveAccessibleDescription(/Dame.*d4.*e8/);
});

test("Deck 07 keeps the three rooks in sequence and separates the test", async ({ page }) => {
  await page.goto("/#admin");
  await page.getByLabel("Deck", { exact: true }).selectOption("mini-07");
  const goal = page.getByLabel("Lernziel", { exact: true });
  const next = page.getByRole("button", { name: "Weiter" });
  const faces = page.locator("button.proof-card");
  await goal.selectOption({ label: "Die drei Rettungsfragen" });
  await expect(faces.first().locator('[data-cutout="5"]')).toHaveCount(1);
  await expect(faces.first()).toHaveAccessibleDescription(/Burgtor.*Schach/);
  await goal.selectOption({ label: "Drei Türme auf c1" });
  await expect(faces.first()).toHaveAccessibleDescription(/Welcher schwarze Turm/);
  await next.click();
  await expect(faces.last()).toHaveAccessibleDescription(/schlägt auf c1/);
  await next.click();
  await expect(faces.last()).toHaveAccessibleDescription(/Matt in zwei Zügen/);
  await goal.selectOption({ label: "Abschluss" });
  for (let i = 1; i <= 4; i++) {
    await expect(page.locator(".review-pager b")).toHaveText(i + " von 4");
    await expect(faces.first().locator("[data-print-hint]")).toHaveCount(0);
    if (i < 4) await next.click();
  }
  await expect(faces.last()).toHaveAccessibleDescription(/g7.*f5.*h7/);
  await page.goto("/#kartenspiele/basics");
  await expect(page.getByRole("link", { name: /16 Zusatzrätsel zu Deck 07/ }))
    .toHaveAttribute("href", "./Deck-07-Extra.pdf");
});
