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
import { archive, save, restore, missed } from "../coach/store.js";
import { pool } from "../src/pool/catalogue.ts";
import { accepts, example } from "../src/pool/engine.ts";
test("pool status and mate paths agree with shared validator", () => {
  for (const topic of ["status", "two", "queenMate"])
    for (const stage of ["0", "1", "2", "3"]) {
      const task = lesson({ mode: "lab", topic, stage }, "w");
      const row = pool.find(
        (e) =>
          e.format === task.provenance.split(":")[0] &&
          e.card.front[0].fen === task.fen,
      );
      expect(row).toBeTruthy();
      const response = topic === "status" ? solve(task).moves[0] : example(row);
      expect(accepts(row, response)).toBe(true);
      if (topic !== "status")
        expect(solve(task).moves).toContain(
          response.slice(0, 5).replace(" ", ""),
        );
    }
});
test("safe promotion against every legal reply, meaningful mate defence", () => {
  for (const stage of ["0", "1", "2", "3"])
    for (const player of ["w", "b"]) {
      const task = lesson({ mode: "ending", topic: "support", stage }, player);
      function visit(history) {
        const { moves, complete } = solve(task, history);
        expect(moves.length).toBeGreaterThan(0);
        for (const m of moves) {
          if (history.length % 2 === 0 && complete.includes(m)) {
            const g = new Chess(task.fen);
            for (const move of [...history, m]) g.move(move);
            expect(g.isDraw()).toBe(false);
            expect(
              g.moves({ verbose: true }).some((r) => r.to === m.slice(2, 4)),
            ).toBe(false);
          } else visit([...history, m]);
        }
      }
      visit([]);
      const defence = lesson({ mode: "lab", topic: "defend", stage }, player);
      expect(solve(defence).moves.length).toBeLessThan(
        new Chess(defence.fen).moves().length,
      );
    }
}, 30000);
test("missed tactic survives reload and stays separate from Academy", () => {
  const data = new Map([["academy", "kept"]]);
  vi.stubGlobal("localStorage", {
    setItem: (k, v) => data.set(k, v),
    getItem: (k) => data.get(k),
    removeItem: (k) => data.delete(k),
  });
  try {
    const options = {
      mode: "guided",
      topic: "mixed",
      stage: "1",
      level: "1",
      help: "manual",
      motion: "0",
      speech: "0",
      clock: "0",
      length: "0",
      pace: "800",
      pause: "0",
      frequency: "3",
    };
    const moment = drills.fork[0].fen;
    save({
      options,
      player: "w",
      game: new Chess(),
      moment,
      motif: "fork",
      help: 0,
      errors: 0,
      elapsed: 0,
    });
    archive(restore(), "Test");
    expect(solve(missed().task).moves).toContain("b5c7");
    expect(data.get("academy")).toBe("kept");
    data.set("chessclue.coach.v1.active", "{");
    expect(restore()).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});
test("direct opposition always has an empty midpoint", () => {
  for (const player of ["w", "b"])
    for (const stage of ["0", "1", "2", "3"]) {
      const task = lesson(
        { mode: "ending", topic: "opposition", stage },
        player,
      );
      for (const m of solve(task).moves) {
        const g = new Chess(task.fen);
        g.move(m);
        const kings = g
          .board()
          .flat()
          .filter((p) => p?.type === "k")
          .map((p) => p.square);
        const [a, b] = kings.map(
          (s) => "abcdefgh".indexOf(s[0]) + 8 * (s[1] - 1),
        );
        const mid = (a + b) / 2;
        expect(
          g.get("abcdefgh"[mid % 8] + (1 + Math.floor(mid / 8))),
        ).toBeUndefined();
      }
    }
  expect(
    solve({ kind: "opposition", fen: "8/8/8/1Pk5/K7/8/8/8 w - - 0 1" }).moves,
  ).not.toContain("a4a5");
});
