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
