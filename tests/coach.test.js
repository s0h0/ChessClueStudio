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
