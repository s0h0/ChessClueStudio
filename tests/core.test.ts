import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  schema,
  parse,
  scene,
  empty,
  create,
  issues,
  squares,
} from "../src/model";
import { square, center, line, place } from "../src/board";
import { slot } from "../src/layout";
import { seal, openVault } from "../src/vault";
import { csvRows, fromRows, table } from "../src/exchange";
import Papa from "papaparse";
it("distributes exactly the validated schema", () =>
  expect(
    JSON.parse(readFileSync("public/project.schema.json", "utf8")),
  ).toEqual(schema));
it("maps all squares and both orientations", () => {
  for (let i = 0; i < 64; i++) {
    const s = square(i);
    expect(center(s)).toEqual([(i % 8) + 0.5, Math.floor(i / 8) + 0.5]);
    expect(center(s, true)).toEqual(center(square(63 - i)));
    expect(squares(place(scene(), s, "R"))?.[i]).toBe("R");
  }
  expect(line("d4", "f5", false, true).path).toBe("M3.5 4.5 L5.5 4.5 L5.5 3.5");
  expect(line("a1", "a8", false, false).angle).toBe(-90);
  expect(line("a1", "h8", true, false).angle).toBe(135);
});
it("mirrors sheet backs including incomplete rows", () => {
  for (let i = 0; i < 7; i++) {
    const [x, y] = slot(i, 3, false);
    expect(slot(i, 3, true)).toEqual([2 - x, y]);
  }
});
it("preserves long records through spreadsheet rows", () => {
  const p = empty(),
    c = create("choice");
  c.question.en = "=A5";
  c.explanation.de = "abc,\n".repeat(8000);
  p.cards = [c];
  expect(fromRows(csvRows(Papa.unparse(table(p))))).toEqual(p);
  expect(() => parse({ ...p, cards: [c, c] })).toThrow();
  expect(() => parse({ ...p, cards: [{ ...c, kind: "future" }] })).toThrow();
});
it("keeps action cards unscored", () => {
  const p = empty(),
    a = create("action");
  p.cards = [a];
  expect(parse(p)).toEqual(p);
  a.editions[0].points = 1;
  expect(() => parse(p)).toThrow();
});
it("distinguishes teaching diagrams and rejects leaked solutions", () => {
  const p = empty(),
    c = create("diagram");
  c.front[0].marks.push({
    from: "a1",
    role: "solution",
    stage: 0,
    shape: "circle",
  });
  expect(issues(c, p)).toContain("Solution visible on front");
  expect(issues(c, p)).not.toContain("Illegal position or solution move");
  c.front[0].kind = "playable";
  expect(issues(c, p)).toContain("Illegal position or solution move");
});
it("authenticates vaults with fresh salts and IVs", async () => {
  const p = empty(),
    k = crypto.randomUUID();
  const text = await seal(p, k),
    a = JSON.parse(text),
    b = JSON.parse(await seal(p, k));
  expect(a.salt).not.toEqual(b.salt);
  expect(a.iv).not.toEqual(b.iv);
  expect(await openVault(text, k)).toEqual(p);
  await expect(openVault(text, k + "!")).rejects.toThrow();
  a.data = (a.data[0] === "a" ? "b" : "a") + a.data.slice(1);
  await expect(openVault(JSON.stringify(a), k)).rejects.toThrow();
});
it("preserves legacy spelling, option index and unknown fields", () => {
  const rows = [
    [
      "ID",
      "QuestionType",
      "QuestionText",
      "QuestionTextDE",
      "AnswearText",
      "AnswearTextDE",
      "QuestionIndex",
      "QuestionOptions",
      "QuestionOptionsDE",
      "Difficulty",
      "Extra",
    ],
    [
      "syn",
      "MultipleChoise",
      "A",
      "B",
      "C",
      "D",
      "1",
      "X#Y",
      "X#Y",
      "4",
      "untouched",
    ],
  ];
  const [card] = fromRows(rows).cards;
  expect(card.legacy?.Extra).toBe("untouched");
  expect(card.options.map((o) => o.correct)).toEqual([false, true]);
  expect(card.editions[0].points).toBe(4);
  expect(card.mapped).toBe(false);
});
it("checks legal replies, blocked rays and factual provenance", () => {
  const c = create("knowledge"),
    p = empty();
  expect(issues(c, p)).toContain("Add a verifiable source URL");
  c.front = [{ ...scene("7k/8/8/8/8/8/P7/R6K w - - 0 1"), kind: "playable" }];
  c.move = "Ra5";
  expect(issues(c, p)).toContain("Illegal position or solution move");
  c.move = "Rb1";
  expect(issues(c, p)).not.toContain("Illegal position or solution move");
});
it("preserves v2 layouts and validates optional board appearance", () => {
  const p = empty();
  expect(parse(p).layout.boardStyle).toBeUndefined();
  p.layout.boardStyle = {
    pieces: "classic",
    light: "#ffffee",
    dark: "#885544",
  };
  expect(fromRows(csvRows(Papa.unparse(table(p)))).layout.boardStyle).toEqual(
    p.layout.boardStyle,
  );
  p.layout.boardStyle.dark = "url(external)";
  expect(() => parse(p)).toThrow();
});
import { wording } from "../src/language";
import { legacyScene } from "../src/legacy";
it("uses chess vocabulary in all translated content", () => {
  for (const term of [
    "Rows and columns",
    "a vertical rank",
    "the d-rank",
    "horizontal file",
  ])
    expect(wording("en", term)).toBeTruthy();
  for (const term of [
    "Reihen und Spalten",
    "die Spalte",
    "senkrechte Reihe",
    "die 4. Linie",
    "a-Reihe",
  ])
    expect(wording("de", term)).toBeTruthy();
  expect(
    wording("de", "Auf der c-Linie und der vierten Reihe."),
  ).toBeUndefined();
  expect(wording("en", "On the c-file and the fourth rank.")).toBeUndefined();
  const p = empty(),
    c = create("choice");
  for (const t of [
    c.question,
    c.answer,
    c.explanation,
    ...c.options.map((o) => o.text),
    ...(c.hints = [{}]),
  ]) {
    t.en = "column";
    expect(issues(c, p).some((e) => e.startsWith("EN ·"))).toBe(true);
    t.en = "file";
  }
});
it("sorts numeric master order stably and keeps the original fields", () => {
  const p = fromRows([
    [
      "ID",
      "Order",
      "QuestionType",
      "Difficulty",
      "QuestionText",
      "QuestionTextDE",
      "AnswearText",
      "AnswearTextDE",
    ],
    ...["10", "2", "2"].map((n, i) => [
      String(i),
      n,
      "Diagram",
      "1",
      "Q",
      "F",
      "A",
      "A",
    ]),
  ]);
  expect(p.cards.map((c) => c.id)).toEqual(["1", "2", "0"]);
  expect(p.cards[0].legacy?.Order).toBe("2");
});
it("maps highlights, bent arrows and rotated tips to their target squares", () => {
  const b = legacyScene(
    scene().fen,
    "coordinates##b1x,c3x,orange,20,5",
    "a1#dodgerblue#h8#indianred#",
  );
  expect(b.marks.map((m) => m.shape)).toEqual(["bent", "square", "square"]);
  for (const black of [true, false])
    for (let i = 0; i < 64; i++)
      for (let j = 0; j < 64; j++) {
        if (i === j) continue;
        const [x, y] = center(square(i), black),
          [u, v] = center(square(j), black);
        const { tip, angle } = line(
          square(i),
          square(j),
          black,
          Math.abs((u - x) * (v - y)) === 2,
        );
        expect(Math.hypot(u - tip[0], v - tip[1])).toBeCloseTo(0.24);
        expect(
          (Math.atan2(v - tip[1], u - tip[0]) * 180) / Math.PI,
        ).toBeCloseTo(angle);
      }
});
it("flags misleading knight arrows and mismatched solution arrows", () => {
  const c = create("diagram"),
    p = empty();
  c.front[0] = { ...scene("7k/8/8/8/3N4/8/8/K7 w - - 0 1"), kind: "playable" };
  c.move = "Ne6";
  c.back = [legacyScene(c.front[0].fen, "d4,e5,orange")];
  c.back[0].marks[0].shape = "bent";
  c.back[0].marks[0].role = "solution";
  expect(issues(c, p)).toEqual(
    expect.arrayContaining([
      "Bent arrows need a knight jump",
      "Solution arrow must show the recorded move",
    ]),
  );
});
import { deckCards, studyCards, reopenRenumbered } from "../src/order";
it("keeps stable deck numbers with gaps and ties regardless of other decks", () => {
  const p = empty();
  const a = create("diagram"),
    b = create("choice"),
    c = create("image"),
    d = create("knowledge", "extra");
  a.editions[0].order = 100;
  b.editions[0].order = c.editions[0].order = 20;
  p.cards = [a, d, b, c];
  expect(deckCards(p, "basics")).toEqual([b, c, a]);
  expect(studyCards(p)).toEqual([b, d, c, a]);
  expect(p.cards).toEqual([a, d, b, c]);
});
it("validates and round trips localized charts and letter grids", () => {
  const p = empty(),
    c = create("image");
  p.cards = [c];
  c.visual = {
    type: "pieces",
    items: [{ piece: "R", caption: { de: "Turm", en: "Rook" } }],
  };
  c.solutionVisual = {
    type: "grid",
    letters: { en: "A".repeat(64), de: "B".repeat(64) },
    marked: { en: [0], de: [61] },
  };
  expect(fromRows(csvRows(Papa.unparse(table(p))))).toEqual(p);
  expect(issues(c, p)).not.toContain("Attach a front image");
  c.visual = c.solutionVisual;
  expect(issues(c, p)).toContain("Answer marks on front grid");
  c.visual.letters.de = "AB";
  expect(issues(c, p)).toContain("Expected 64 uppercase letters in de");
});
it("reopens only the layout review of renumbered cards", () => {
  const before = empty();
  before.cards = [create("choice"), create("diagram"), create("image")];
  for (const c of before.cards) {
    c.approved = true;
    c.checks = ["Chess", "Layout"];
  }
  const after = structuredClone(before);
  after.cards.splice(1, 1);
  reopenRenumbered(before, after);
  expect(after.cards[0].approved).toBe(true);
  expect(after.cards[1].approved).toBe(false);
  expect(after.cards[1].checks).toEqual(["Chess"]);
});
import { challenge, invite, lesson, score } from "../src/match";
import { Chess } from "chess.js";
it("scores 32 mirrored matches and verifies the legal check evasion", () => {
  for (let seed = 0; seed < 32; seed++) {
    const tasks = Array.from({ length: 5 }, (_, i) => lesson(seed, i));
    expect(
      score(
        seed,
        tasks.map((t) => t.target),
      ),
    ).toBe(15);
    expect(score(seed, Array(5).fill("a1"))).toBe(0);
    const game = new Chess(tasks[3].board.fen);
    expect(game.inCheck()).toBe(true);
    expect(
      game
        .moves({ verbose: true })
        .filter((m) => m.piece === "b")
        .map((m) => m.to),
    ).toEqual([tasks[3].target]);
  }
  expect(challenge("#spielen/v1/17/10101")).toEqual({ seed: 17, points: 9 });
  expect(challenge("#spielen/v1/33/10101")).toBeUndefined();
  expect(challenge("#spielen/v1/17/101011")).toBeUndefined();
  expect(invite("#spielen/live/../../")).toBeUndefined();
});
it("keeps arrow tips clear of occupied teaching targets in either orientation", () => {
  for (const black of [true, false]) {
    for (const [from, to, bent] of [
      ["e3", "e4", false],
      ["e4", "d5", false],
      ["d4", "f5", true],
    ] as const) {
      const { tip, short, u, v } = line(from, to, black, bent, false, true);
      expect(Math.hypot(u - tip[0], v - tip[1])).toBeCloseTo(0.46);
      expect(short).toBe(from === "e3");
    }
  }
});
