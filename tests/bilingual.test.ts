import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { bilingualIssues } from "../src/bilingual";
import type { Project } from "../src/model";

// Inspect source before import can silently clean legacy markers.
const master: Project = JSON.parse(
  readFileSync("public/ChessClueMaster.json", "utf8"),
);
it("checks all public translation pairs before normalization", () => {
  expect(master.languages).toEqual(expect.arrayContaining(["de", "en"]));
  expect(master.cards).toHaveLength(337);
  expect(
    master.cards.flatMap((c) =>
      bilingualIssues(c, true).map((error) => c.id + " " + error),
    ),
  ).toEqual([]);
});
it("rejects old or damaged markup without rejecting checkmate", () => {
  const c = structuredClone(master.cards[0]);
  for (const token of [
    "##T",
    "#RED#",
    "#G#",
    "<b>",
    "[fake|yes]",
    "[focus| ]",
    "[focus|x",
    "�",
  ]) {
    c.question.en = token;
    expect(bilingualIssues(c), token).not.toEqual([]);
  }
});
it("checks the target and visible role even when both languages agree", () => {
  const c = structuredClone(master.cards.find((c) => c.id === "40")!);
  c.answer.en = c.answer.en
    .replace("legal|d5", "focus|d5")
    .replace("focus|d7", "legal|d7");
  expect(bilingualIssues(c).join()).toContain("Different roles");
  c.answer.de = c.answer.en;
  expect(bilingualIssues(c).join()).toContain("board mismatch");
});
it("detects unmarked notation drift and missing translations", () => {
  const c = structuredClone(master.cards[0]);
  c.explanation = { de: "Dxh2+", en: "Qxh2#" };
  expect(bilingualIssues(c).join()).toContain("Different roles");
  c.explanation = { de: "Dxh2+" };
  expect(bilingualIssues(c).join()).toContain("Missing en");
});
it("checks castling, move order and notation across translations", () => {
  const c = structuredClone(master.cards[0]);
  for (const [de, en] of [
    ["O-O", "O-O-O"],
    ["Dg6+ Kh8 Dh6+", "Qh6+ Kh8 Qg6+"],
    ["b8=D", "b8=R"],
  ]) {
    c.answer = { de, en };
    expect(bilingualIssues(c).join()).toContain("Different roles");
  }
});
it("detects uncolored targets, hidden groups and broken spans", () => {
  const c = structuredClone(master.cards.find((c) => c.id === "3")!);
  c.back[0].marks.forEach((m) => (m.role = "legal"));
  expect(bilingualIssues(c).join()).toContain("missing board role");
  const d = structuredClone(master.cards.find((c) => c.id === "40")!);
  d.answer = { en: "d5", de: "d5" };
  expect(bilingualIssues(d, true).join()).toContain("missing board color");
  d.answer = { en: "[legal|d5\n!]", de: "[legal|d5\n!]" };
  expect(bilingualIssues(d).join()).toContain("Invalid role");
});
