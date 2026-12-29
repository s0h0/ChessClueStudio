import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import { expect, it } from "vitest";
import { parse, issues, squares } from "../src/model";

const project = parse(
  JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
);
const { cards } = project;
const get = (id: number) => cards.find((c) => c.id === String(id))!;
it("keeps the reviewed diagrams in sync with the legal solution", () => {
  const lines: Record<number, string> = {
    33: "Kd5",
    35: "Kg8",
    64: "Rxd3",
    69: "Kxf3",
    80: "Nc3+",
    90: "Rb1#",
    93: "Qxh2+ Kxh2 Rh4#",
    98: "O-O",
    103: "O-O-O",
    119: "Qg6+",
    118: "Qxf6",
    143: "Nf6",
    159: "d4",
    165: "Kxe2",
    161: "Nf6",
    169: "Ra8#",
  };
  for (const [id, line] of Object.entries(lines)) {
    const c = get(Number(id)),
      game = new Chess(c.front[0].fen);
    if (id === "35") expect(game.moves()).toEqual(["Kg8"]);
    for (const san of line.split(" "))
      expect(game.move(san, { strict: true }).san, id).toBe(san);
    expect(game.fen(), id).toBe(c.back[0].fen);
    if (id === "118") expect(game.isStalemate()).toBe(true);
  }
  const opening = new Chess();
  for (const move of ["e4", "e5", "Qg4"]) opening.move(move);
  expect(opening.fen()).toBe(get(161).front[0].fen);
  expect(get(27).back[0].fen.startsWith("7R/")).toBe(true);
});
it("checks German mate notation and forced replies against the starting boards", () => {
  const letters: Record<string, string> = { S: "N", L: "B", T: "R", D: "Q" };
  const mates = cards.filter((c) => c.id.startsWith("lichess-"));
  expect(mates.length).toBeGreaterThanOrEqual(40);
  for (const c of mates) {
    const game = new Chess(c.front[0].fen);
    const moves = c.answer.de
      .replace(/\[solution\|([^\]]+)\]/g, "$1")
      .split(" ");
    for (const [index, move] of moves.entries()) {
      const san = move.replace(/^[SLTD]/, (s) => letters[s]);
      expect(c.answer.en.split(" ")[index], c.id).toBe(
        "[solution|" + san + "]",
      );
      if (index === 1) expect(game.moves(), c.id).toEqual([san]);
      expect(game.move(san, { strict: true }).san, c.id).toBe(san);
    }
    expect(game.isCheckmate(), c.id).toBe(true);
    expect(c.explanation.de, c.id).toMatch(/[a-h][1-8]/);
  }
});
it("keeps one solution per choice and varies its position across the master and strategy set", () => {
  const choices = cards.filter((c) => c.options.length);
  for (const c of choices)
    expect(
      c.options.filter((o) => o.correct),
      c.id,
    ).toHaveLength(1);
  for (const group of [
    choices,
    choices.filter((c) => Number(c.id) >= 122 && Number(c.id) <= 169),
  ]) {
    const counts = [0, 0, 0, 0];
    for (const c of group)
      if (c.options.length === 4)
        counts[c.options.findIndex((o) => o.correct)]++;
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(Math.max(...counts)).toBeLessThanOrEqual(1.5 * Math.min(...counts));
  }
});

it("starts Foundations with 32 ordered teaching cards and hides solutions", () => {
  const block = cards.slice(0, 32);
  expect(new Set(block.map((c) => c.objective)).size).toBe(8);
  block.forEach((card, i) => {
    expect(card.id).toBe("M01-board-" + String(i + 1).padStart(3, "0"));
    expect(card.editions[0]).toMatchObject({ deck: "basics", order: i + 1 });
    expect(card.prerequisites).toBe(
      block[4 * Math.floor(i / 4) - 1]?.objective ?? "",
    );
    expect(card.stage).toBe(["P1", "P2", "P3", "P5"][i % 4]);
    for (const board of card.front) {
      expect(board.kind).toBe("teaching");
      expect(
        board.marks.every(
          (m) =>
            m.stage === 0 && ["neutral", "candidate", "focus"].includes(m.role),
        ),
      ).toBe(true);
    }
    expect(card.back[0].marks.every((m) => m.stage === 4)).toBe(true);
    for (const board of [...card.front, ...card.back])
      expect(board.orientation).toBe("white");
    expect(card.editions.some((e) => e.deck === "m01-start")).toBe(i % 4 !== 2);
    expect(card.difficulty).toBeLessThanOrEqual(3);
  });
  expect(
    cards
      .slice(32)
      .every((c) =>
        c.editions.every(
          (e) => e.deck !== "basics" || (e.order ?? Infinity) > 32,
        ),
      ),
  ).toBe(true);
});

it("keeps the short course playable and preserves the original 32 cards separately", () => {
  const original = parse(
    JSON.parse(readFileSync("docs/archive/M01-original.json", "utf8")),
  );
  expect(original.cards.map((c) => c.id)).toEqual(
    cards.slice(0, 32).map((c) => c.id),
  );
  expect(original.cards[31].front[0].orientation).toBe("black");
  const short = cards.flatMap((c) =>
    c.editions.filter((e) => e.deck === "m01-start"),
  );
  expect(short).toHaveLength(24);
  expect(new Set(short.map((e) => e.points))).toEqual(new Set([1, 2, 3, 4, 5]));
});

it("teaches king, queen and rook by shape before any moves", () => {
  const block = cards.slice(32, 37);
  block.forEach((card, i) => {
    expect(issues(card, project)).toEqual([]);
    expect(card.objective).toBe("M01.kqr");
    expect(card.prerequisites).toBe("M01.review");
    expect(card.stage).toBe("P" + (i + 1));
    expect(card.editions).toEqual([
      { deck: "basics", order: 33 + i, level: 1, points: i + 1 },
    ]);
    for (const board of card.front) {
      expect(board.kind).toBe("teaching");
      expect(board.marks).toEqual([]);
      expect(board.coordinates).toBe(false);
    }
    for (const board of card.back) {
      expect(board.fen).toBe(card.front[0].fen);
      const pieces = squares(board.fen)!;
      const targets = board.marks.map((m) => {
        expect(m).toMatchObject({ role: "correct", stage: 4, shape: "square" });
        return pieces[
          (8 - Number(m.from[1])) * 8 + "abcdefgh".indexOf(m.from[0])
        ];
      });
      expect(targets.join("")).toBe(["", "q", "R", "Rr"][i]);
    }
  });
  const chart = block[4].solutionVisual;
  expect(chart?.type).toBe("pieces");
  if (chart?.type === "pieces")
    expect(chart.items.map((x) => x.piece).join("")).toBe(
      squares(block[4].front[0].fen)!.replaceAll(".", ""),
    );
});
