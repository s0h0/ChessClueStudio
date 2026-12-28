import { it, expect } from "vitest";
import { pool, sets } from "../src/pool/catalogue";
import {
  draw,
  example,
  accepts,
  validResponse,
  branches,
  version,
} from "../src/pool/engine";
import { Hub } from "../src/online/hub";
import { defaults, deck, levels, rules, task } from "../src/online/game";

it("validates all primary answers, alternatives, unordered sets and forced replies", () => {
  expect(pool).toHaveLength(550);
  for (const e of pool) {
    const answer = example(e);
    expect(validResponse(e, answer), e.family).toBe(true);
    expect(accepts(e, answer), e.family).toBe(true);
    expect(accepts(e, "")).toBe(false);
    expect(accepts(e, answer + " " + answer)).toBe(false);
    if (e.format === "two") {
      expect(accepts(e, answer.slice(0, -6))).toBe(false);
      for (const s of e.solutions) {
        const offset = 6 + branches(e).indexOf(s.slice(6, 11)) * 6;
        expect(
          accepts(
            e,
            answer.slice(0, offset) + s.slice(12) + answer.slice(offset + 5),
          ),
        ).toBe(true);
      }
    } else for (const s of e.solutions) expect(accepts(e, s)).toBe(true);
    if (sets.includes(e.format)) {
      expect(accepts(e, answer.split(" ").reverse().join(" "))).toBe(true);
      expect(accepts(e, answer.slice(3))).toBe(false);
    }
  }
});
it("filters by theme, handles exhaustion and avoids the preceding deal", () => {
  const a = draw("Taktik", 10, [], () => 0.5);
  expect(draw("Taktik", 10, [], () => 0.5)).toEqual(a);
  expect(draw("Taktik", 10, a).some((e) => a.includes(e))).toBe(false);
  expect(() =>
    draw("empty", 2, [], Math.random, [a[0], { ...a[0] }]),
  ).toThrow();
  for (const mode of Object.keys(rules) as (keyof typeof rules)[])
    for (const level of Object.keys(levels) as (keyof typeof levels)[])
      for (const count of [5, 10]) {
        const d = deck({ ...defaults, mode, level, count });
        expect(new Set(d.map((t) => task(t).e.family)).size).toBe(count);
        expect(d.map((t) => t.version)).toEqual(Array(count).fill(version));
        if (level === "Wissen")
          expect(d.every((t) => task(t).e.format === "fact")).toBe(true);
      }
});
it("rejects incompatible peers before assigning seats", () => {
  const hub = new Hub();
  let error = "";
  hub.attach(
    {
      profile: { name: "Gast", icon: 0 },
      token: crypto.randomUUID(),
      create: false,
      code: "ABCD23",
      version: "stale",
    },
    {
      close() {},
      send(m) {
        if ("error" in m) error = m.error;
      },
    },
  );
  expect(error).toContain("aktualisiert");
  expect(hub.game.players).toHaveLength(0);
});
import { dangerLines } from "../src/pool/Player";
import { SQUARES } from "chess.js";
it("shows attackers after captures and opening lines when the king leaves", () => {
  for (const [start, target, attacker, fen] of [
    ["c3", "b4", "e1", "k7/8/8/8/8/2K5/8/4b3 w - - 0 1"],
    ["h7", "h8", "h3", "k7/7K/8/8/8/7r/8/8 w - - 0 1"],
    ["d5", "e4", "c6", "k7/8/2b5/3K4/4n3/8/8/8 w - - 0 1"],
    ["a3", "a2", "a8", "r6k/8/8/8/8/K7/8/8 w - - 0 1"],
  ]) {
    const b = { ...pool[0].card.front[0], fen };
    const [line] = dangerLines(b, start, target);
    expect(line.attackers).toContain(attacker);
    expect(line.board.marks[0]).toMatchObject({
      from: attacker,
      to: target,
      role: "threat",
    });
  }
});
it("supports all 64 selectable squares and never doubles cooperative points in discovery", () => {
  const e = pool.find((x) => x.format === "reach")!;
  expect(validResponse(e, SQUARES.join(" "))).toBe(true);
  expect(accepts(e, SQUARES.join(" "))).toBe(false);
  for (let i = 0; i < 20; i++)
    expect(
      deck({ ...defaults, mode: "Team", level: "Entdecken", count: 10 }).every(
        (t) => task(t).e.format !== "team",
      ),
    ).toBe(true);
});
import { capacityFor, betaDigest, digest } from "../src/pool/engine";
it("binds public eligibility to exact reviewed content and tracks independent families", () => {
  expect(digest(pool)).toBe(betaDigest);
  expect(digest([...pool, { ...pool[0], revision: 99 }])).not.toBe(betaDigest);
  expect(capacityFor([pool[0], { ...pool[1], family: pool[0].family }])).toBe(
    1,
  );
  expect(pool.some((e) => e.format === "two" && branches(e).length > 1)).toBe(
    true,
  );
});
