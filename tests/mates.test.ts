import { it, expect } from "vitest";
import { Chess } from "chess.js";
import {
  addMates,
  diagrams,
  mateProject,
  puzzles,
} from "../src/learning/decks";
import { issues, empty } from "../src/model";
import { learningStats } from "../src/learning/profile";
import { record, tasks } from "../src/learning/mastery";
import { missions } from "../src/learning/catalogue";

it("replays the setup and all 40 Lichess lines, including the forced defence", () => {
  const p = mateProject();
  expect(p.cards).toHaveLength(40);
  expect(new Set(p.cards.map((c) => c.front[0].fen)).size).toBe(40);
  for (const deck of p.decks)
    for (const side of ["white", "black"])
      expect(
        p.cards.filter(
          (c) =>
            c.editions[0].deck === deck.id && c.front[0].orientation === side,
        ),
      ).toHaveLength(10);
  for (const [index, c] of p.cards.entries()) {
    const r = puzzles[index],
      game = new Chess(r.fen);
    game.move(r.setup);
    expect(c.front[0].fen).toBe(game.fen());
    expect(c.front[0].marks).toEqual([]);
    expect(c.module).toBe("Mate");
    expect(c.approved).toBe(false);
    expect(issues(c, p)).toEqual([]);
    expect(c.source).toBe("https://lichess.org/training/" + r.id);
    if (r.solution.length === 3)
      expect(game.moves().some((s) => s.endsWith("#"))).toBe(false);
    for (const [i, uci] of r.solution.entries()) {
      const m = game.move(uci);
      expect(c.back[0].marks[i]).toMatchObject({
        from: m.from,
        to: m.to,
        shape: m.piece === "n" ? "bent" : "arrow",
      });
      if (!i && r.solution.length === 3) expect(game.moves()).toHaveLength(1);
    }
    expect(game.isCheckmate()).toBe(true);
  }
  const draft = empty();
  expect(addMates(draft)).toBe(40);
  expect(addMates(draft)).toBe(0);
  expect(draft.decks).toHaveLength(3);
});
it("pairs five printable examples with identical coordinates in both views", () => {
  const p = diagrams();
  expect(p.cards).toHaveLength(10);
  for (let i = 0; i < 10; i += 2) {
    const a = p.cards[i],
      b = p.cards[i + 1];
    expect(issues(a, p)).toEqual([]);
    expect(a.back[0].orientation).toBe("white");
    expect(b.back[0]).toEqual({ ...a.back[0], orientation: "black" });
  }
});
it("rewards independent work once and keeps mistakes open through assisted retries", () => {
  const c = tasks(missions[0])[1];
  const wrong = record(c, "practice", false, false, 0),
    hint = record(c, "training", true, true, 0),
    ok = record(c, "training", true, false, 0);
  expect(learningStats([wrong, hint])).toMatchObject({
    xp: 0,
    assisted: 1,
    retry: c.id,
  });
  expect(learningStats([wrong, hint, ok, ok])).toMatchObject({
    xp: 5,
    retry: undefined,
    independent: 1,
    assisted: 0,
  });
  expect(learningStats([{ ...ok, revision: -1 }]).xp).toBe(0);
});
it("leaves a custom deck untouched on ID conflict", () => {
  const p = empty();
  p.decks[0].id = "mate1";
  const before = structuredClone(p);
  expect(() => addMates(p)).toThrow(/already in use/);
  expect(p).toEqual(before);
});
