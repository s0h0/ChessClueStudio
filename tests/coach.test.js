import { test, expect } from "vitest";
import { Chess } from "chess.js";
import { drills } from "../coach/drills.js";
import { suggest } from "../coach/engine.js";
import { answer } from "../coach/tutor.js";
test("All training positions reach the promised checkmate or fork", () => {
  for (const [topic, tasks] of Object.entries(drills)) {
    for (const task of tasks) {
      const board = new Chess(task.fen);
      const move = board.move(task.move);
      if (topic === "fork") {
        expect(board.inCheck()).toBe(true);
        const rook = board
          .board()
          .flat()
          .find((p) => p?.type === "r");
        expect(board.attackers(rook.square, "w")).toContain(move.to);
      } else expect(board.isCheckmate()).toBe(true);
    }
  }
});
test("Questions leave the game intact and all levels respond legally", () => {
  const board = new Chess();
  const fen = board.fen();
  expect(answer(board, "Was wäre mit e4?")).toContain("e2 → e4");
  expect(board.fen()).toBe(fen);
  board.move("e4");
  for (const depth of [1, 2, 3])
    expect(
      new Chess(board.fen()).move(suggest(board.fen(), depth)),
    ).toBeTruthy();
});
import { lesson, paths, perspective } from "../coach/lessons.js";
import { solve, mateWithin } from "../coach/validate.js";
import { tactics } from "../coach/tactics.js";
import { analyse, cancel } from "../coach/analysis.js";
import { vi } from "vitest";
for (const mode of ["tactics", "opening", "ending", "lab"])
  for (const topic of paths[mode]) {
    test(
      "Verified exercises " + mode + " " + topic,
      () => {
        const roots = new Set();
        for (const stage of ["0", "1", "2", "3"])
          for (const player of ["w", "b"]) {
            const task = lesson({ mode, topic, stage }, player),
              game = new Chess(task.fen);
            if (player === "w") roots.add(game.fen());
            expect(game.turn()).toBe(player);
            const k = game
              .board()
              .flat()
              .find((p) => p?.type === "k" && p.color !== player);
            expect(game.isAttacked(k.square, player)).toBe(false);
            const answers = solve(task);
            expect(answers.moves.length, task.id).toBeGreaterThan(0);
            if (task.choices)
              expect(task.choices[answers.moves[0]]).toBeTruthy();
            else
              for (const code of answers.moves)
                expect(new Chess(task.fen).move(code)).toBeTruthy();
          }
        expect(roots.size).toBe(4);
      },
      30000,
    );
  }
test("fork proof rejects capture and plays every defence", () => {
  const task = lesson({ mode: "tactics", topic: "fork", stage: "0" }, "w");
  const game = new Chess(task.fen);
  game.put({ type: "r", color: "b" }, "c8");
  expect(tactics(game.fen(), "fork")).toEqual([]);
  for (const defense of solve(task, ["b5c7"]).moves)
    expect(solve(task, ["b5c7", defense]).complete).toContain("c7a8");
});
test("mate within two allows alternatives for each reply, excludes stalemate", () => {
  const g = new Chess("1k6/3KQ3/8/8/8/8/8/8 w - - 0 1");
  expect(mateWithin(g, 1)).toEqual([]);
  expect(mateWithin(g, 2)).toContain("d7c6");
  g.move("d7c6");
  expect(g.moves().length).toBe(2);
  for (const r of g.moves()) {
    g.move(r);
    expect(mateWithin(g, 1).length).toBeGreaterThan(0);
    g.undo();
  }
  expect(mateWithin(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"), 2)).toEqual(
    [],
  );
});
test("perspective preserves clocks, castling and en passant", () => {
  const fen = "r3k2r/8/8/8/3pP3/8/8/R3K2R b KQkq e3 0 17";
  expect(perspective(perspective(fen, "w"), "b")).toBe(fen);
});
test("old worker cannot reply after replacement at identical FEN", () => {
  const workers = [];
  vi.stubGlobal(
    "Worker",
    class {
      constructor() {
        workers.push(this);
      }
      terminate() {}
      postMessage(msg) {
        this.msg = msg;
      }
    },
  );
  try {
    const receive = vi.fn(),
      state = { game: new Chess(), options: { mode: "guided" }, player: "w" };
    analyse(state, receive, () => {});
    analyse(state, receive, () => {});
    for (const w of workers)
      w.onmessage({ data: { ...w.msg, result: { moves: ["d2d4"] } } });
    expect(receive).toHaveBeenCalledTimes(1);
  } finally {
    cancel();
    vi.unstubAllGlobals();
  }
});
