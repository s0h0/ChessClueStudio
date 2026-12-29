import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import items from "../src/shop.json";
import decks from "../src/cardSets.json";

test("Shop and public business case agree on offers and audiences", () => {
  const plan = readFileSync("docs/BUSINESS_CASE.md", "utf8");
  expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
  expect(new Set(items.map((item) => item.name)).size).toBe(items.length);
  for (const item of items) {
    expect(item.example.trim()).not.toBe("");
    expect(plan).toContain(
      `| **${item.name}** | ${item.groups.join(", ")} | ${item.description} |`,
    );
  }
});

test("Starter Set has the approved price and the current first five decks plus ten actions", () => {
  const starter = items.find((item) => item.id === 7)!;
  expect(starter.name).toBe("ChessClue Starter Set");
  expect(starter.price).toBe(4995);
  const included = decks.filter((deck) => /^mini-0[1-5]$/.test(deck.id));
  expect(included).toHaveLength(5);
  const total = included.reduce((sum, deck) => sum + deck.count, 0) + 10;
  expect(starter.description).toContain(`${total} Karten`);
  expect(starter.description).toContain("1–8 Spieler ab 5 Jahren");
  for (const deck of included)
    expect(starter.example).toContain(deck.name.split(" · ")[1]);
  expect(items.filter((item) => item.id !== 7).map((item) => item.id)).toEqual([
    1, 2, 3, 4, 5, 6,
  ]);
});
