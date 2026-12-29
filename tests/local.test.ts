import { expect, it } from "vitest";
import {
  advance,
  deal,
  problem,
  standings,
  turn,
  type Setup,
  type Deck,
} from "../src/local/game";
import { example, available } from "../src/pool/engine";
function setup(...decks: Deck[]): Setup {
  return {
    team: false,
    rounds: 10,
    hints: true,
    seats: decks.map((deck, i) => ({ name: "Name " + i, icon: i, deck })),
  };
}
it("allocates separate cards across overlapping decks and validates group limits", () => {
  const s = setup(
    "Gemischt",
    "Taktik",
    "Grundlagen",
    "Wissen",
    "Grundlagen",
    "Gemischt",
  );
  const m = deal(s);
  expect(m.cards.length).toBe(60);
  expect(new Set(m.cards.map((c) => c.family)).size).toBe(60);
  const boards = m.cards.flatMap((e) =>
    e.card.front.slice(0, 1).map((b) => b.fen.split(" ")[0]),
  );
  expect(new Set(boards).size).toBe(boards.length);
  m.cards.forEach((card, i) =>
    expect(available(s.seats[i % 6].deck).includes(card)).toBe(true),
  );
  expect(
    problem(setup("Wissen", "Wissen", "Wissen", "Wissen", "Wissen", "Wissen")),
  ).toContain("fünf");
  s.seats[0].name = "name 1 ";
  expect(problem(s)).toContain("unterschiedliche");
});
it("requires a handoff, scores once, skips safely and shares tied places", () => {
  let m = deal(setup("Grundlagen", "Wissen", "Gemischt"));
  for (let i = 0; i < 30; i++) {
    expect(m.step).toBe("pass");
    const { seat, round, points, card } = turn(m);
    expect(points).toBe(((round - 1) % 5) + 1);
    const answer = {
      type: "answer",
      value: seat === 1 ? "" : example(card),
    } as const;
    expect(advance(m, answer)).toBe(m);
    m = advance(advance(m, { type: "reveal" }), answer);
    expect(turn(m).index).toBe(i);
    expect(advance(m, answer)).toBe(m);
    m = advance(m, { type: "next" });
    if (seat === 2) {
      expect(m.step).toBe("scores");
      m = advance(m, { type: "next" });
    }
  }
  expect(m.step).toBe("scores");
  expect(standings(m).rows.map((r) => [r.place, r.score])).toEqual([
    [1, 30],
    [1, 30],
    [3, 0],
  ]);
  expect(standings({ ...m, setup: { ...m.setup, team: true } })).toMatchObject({
    total: 60,
    target: 54,
  });
});
it("a miss does not reduce the next round's value", () => {
  const m = deal({ ...setup("Wissen", "Taktik"), rounds: 5 });
  const result = standings({ ...m, answers: ["", "", example(m.cards[2])] });
  expect(result.rows[0].history).toEqual([0, 2]);
  expect(result.target).toBe(18);
});
