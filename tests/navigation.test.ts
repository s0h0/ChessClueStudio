import { it, expect } from "vitest";
import { routes, menu } from "../src/routes";
import table from "../docs/navigation.json";
import before from "./exercises-before.json";
import { pool } from "../src/pool/catalogue";
import { missions } from "../src/learning/catalogue";
import { puzzles } from "../src/learning/decks";
it("accounts for every registered route and unique sibling order", () => {
  expect(table.map((row) => row[2]).sort()).toEqual([...routes].sort());
  expect(new Set(table.map((row) => row[0] + "/" + row[1])).size).toBe(
    table.length,
  );
  expect(
    table
      .filter((r) => r[0] === "main")
      .sort((a, b) => +a[1] - +b[1])
      .map((r) => r.slice(2, 4)),
  ).toEqual(menu);
});
it("keeps all previous exercises", () => {
  expect(pool.map((e) => e.card.id)).toEqual(before.practice);
  expect(new Set(before.practice).size).toBe(before.practice.length);
  expect(missions.flatMap((m) => m.items)).toEqual(before.missions);
  expect(puzzles.map((p) => p.id)).toEqual(before.mates);
});

import sets from "../src/cardSets.json";
import master from "../public/ChessClueMaster.json";
it("keeps the Basics set overview aligned with the published mini-decks", () => {
  expect(sets.map((set) => set.id)).toEqual(
    master.decks.map((deck) => deck.id),
  );
  for (const set of sets) {
    const cards = master.cards.filter((c) =>
      c.editions.some((e) => e.deck === set.id),
    );
    expect(set).toMatchObject({
      ...master.decks.find((d) => d.id === set.id),
      count: cards.length,
      topics: [...new Set(cards.map((c) => c.objective))],
    });
  }
});
