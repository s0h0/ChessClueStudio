import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse, reviews } from "../src/model";
import { deckCards } from "../src/order";
import { printBatch } from "../src/printBatch";

const project = parse(
  JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
);
const ids = project.decks.map((d) => d.id);

it("prints both shared inserts then all ten intact playing sequences in project order", () => {
  const { rows, counts } = printBatch(
    project,
    [...ids].reverse(),
    "de",
    [],
    false,
  );
  expect(rows).toHaveLength(
    project.cards.filter((c) => c.kind !== "rules").length + 2,
  );
  expect(rows.slice(0, 2).map((r) => r.card.objective)).toEqual([
    "Regelkarte",
    "Geschichtenkarte",
  ]);
  expect(rows.filter((x) => x.card.kind === "rules")).toHaveLength(2);
  expect(counts.map((x) => x.id)).toEqual(ids);
  expect(rows.slice(2)).toEqual(
    ids.flatMap((deck) =>
      deckCards(project, deck)
        .slice(2)
        .map((card) => ({ deck, card })),
    ),
  );
});

it("filters before choosing the insert, preserves custom rules and repeated editions", () => {
  const p = structuredClone(project);
  const a = deckCards(p, ids[0])[0],
    b = deckCards(p, ids[1])[0];
  const shared = deckCards(p, ids[0])[2];
  shared.editions.push({ ...shared.editions[0], deck: ids[1], points: 3 });
  p.cards = [a, b, shared];
  b.approved = true;
  b.checks = [...reviews];
  const decks = ids.slice(0, 2);
  expect(
    printBatch(p, decks, "de", [], true).rows.map((r) => r.card.id),
  ).toEqual([b.id]);
  expect(
    printBatch(p, decks, "de", [shared.id], false).rows.map((r) => r.deck),
  ).toEqual(decks);
  expect(printBatch(p, [], "de", [], false).rows).toEqual([]);
  b.answer.de += "!";
  expect(
    printBatch(p, decks, "de", [], false).rows.map((r) => r.card.id),
  ).toEqual([a.id, shared.id, b.id, shared.id]);
});

it("keeps the rule before the story even if supplied by different decks", () => {
  const story = deckCards(project, ids[0])[1];
  const rule = deckCards(project, ids[1])[0];
  const selected = [story.id, rule.id];
  const { rows } = printBatch(project, ids, "de", selected, false);
  expect(rows.map((r) => r.card.id)).toEqual([rule.id, story.id]);
  const edited = structuredClone(story);
  edited.answer.de += "!";
  const custom = printBatch(
    { ...project, cards: [edited] },
    ids,
    "de",
    [],
    false,
  );
  expect(custom.insertCount).toBe(0);
  expect(custom.rows[0].card).toBe(edited);
});
