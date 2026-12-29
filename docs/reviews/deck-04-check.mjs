// Run from the repository root with node docs/reviews/deck-04-check.mjs.
// Numbers are exercise positions, after excluding both inserts and the creative card.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import { deckCards } from "../../src/order.ts";
const project = JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8"));
const cards = deckCards(project, "mini-04").filter(
  (c) => !["rules", "creative"].includes(c.kind),
);
const tasks = [null, ...cards];
const coverage = new Set();
function board(n, i = 0) {
  coverage.add(n);
  return new Chess(tasks[n].front[i].fen);
}
function moves(n, from, i = 0) {
  return board(n, i)
    .moves({ square: from, verbose: true })
    .map((m) => m.to)
    .sort();
}
function result(n, move, i = 0) {
  const pos = board(n, i);
  pos.move(move);
  assert.equal(pos.fen(), tasks[n].back[i].fen, "result " + n);
}
for (const [n, c] of tasks.entries()) {
  if (!c) continue;
  for (const b of [...c.front, ...c.back]) {
    const pos = new Chess(b.fen);
    const inactive = pos.turn() === "b" ? "w" : "b";
    assert.ok(
      !pos.isAttacked(
        pos.findPiece({ color: inactive, type: "k" })[0],
        pos.turn(),
      ),
      "inactive king " + n,
    );
  }
}
assert.deepEqual(board(1).attackers("c1", "b"), ["c5"]);
assert.equal(board(2).inCheck(), false);
assert.deepEqual(board(3).attackers("c1", "b"), ["a3"]);
assert(board(1).inCheck());
result(5, "c1b1");
assert(!moves(6, "c1").includes("c2"));
result(6, "c1b1");
assert.deepEqual(moves(7, "a1"), ["b1", "b2"]);
const exits = moves(8, "e1");
assert(!exits.includes("d2") && exits.includes("f1") && exits.includes("f2"));
result(9, "c1c2");
result(10, "c1c2");
assert(!moves(10, "c1", 1).includes("c2"));
assert.deepEqual(board(10, 1).attackers("c2", "b"), ["e4"]);
result(11, "a1c3");
assert(
  board(12).inCheck() &&
    board(12)
      .moves({ verbose: true })
      .every((m) => m.piece === "k"),
);
result(12, "c1b1");
assert(board(13).attackers("g7", "w").includes("f6"));
for (const n of [14, 16, 19, 40]) assert(board(n).isCheckmate(), "mate " + n);
assert.deepEqual(moves(15, "h8"), ["g7"]);
result(15, "h8g7");
for (const n of [17, 18, 19, 46])
  assert(board(n, Number(n === 19)).isStalemate(), "patt " + n);
result(21, "e1g1");
assert(!moves(22, "e1").includes("g1"));
const blocked = board(22);
assert.deepEqual(blocked.remove("f1"), { type: "b", color: "w" });
assert(blocked.moves().includes("O-O"));
assert(board(24).inCheck() && !moves(24, "e1").includes("g1"));
result(24, "e1d1");
for (const n of [25, 26]) result(n, "e1c1");
assert(board(27).isAttacked("d1", "b") && !moves(27, "e1").includes("c1"));
result(27, "e1f1");
assert(board(28).isAttacked("c1", "b") && !moves(28, "e1").includes("c1"));
assert(board(28, 1).isAttacked("b1", "b"));
result(28, "e1c1", 1);
result(29, "c7c8q");
assert.deepEqual(
  board(29)
    .moves({ square: "c7", verbose: true })
    .map((m) => m.promotion)
    .sort(),
  ["b", "n", "q", "r"],
);
result(32, "f2f1n");
assert(!moves(34, "e5").includes("d6"));
result(34, "e5e6");
for (const [n, move] of [
  [33, "e5d6"],
  [36, "b4c3"],
  [48, "g5h6"],
]) {
  assert(board(n).move(move).isEnPassant());
  result(n, move);
}
assert(board(39).inCheck());
assert.deepEqual(moves(39, "h8"), ["g7", "h7"]);
assert(board(41).inCheck() && !moves(41, "f2").includes("f3"));
result(41, "g2f3");
result(42, "c7c8q");
const start = new Chess();
start.move("e4");
assert.equal(board(43, 1).fen(), start.fen());
assert.notEqual(board(43).turn(), start.turn());
assert.equal(board(43).get("e7"), undefined);
assert.deepEqual(board(43).get("e5"), { color: "b", type: "p" });
assert(!moves(45, "h1").includes("g1"));
result(45, "h1h2");
result(47, "e8g8");
assert.deepEqual(
  [...coverage].sort((a, b) => a - b),
  cards.flatMap((c, i) => (c.front.length ? [i + 1] : [])),
);
console.log(
  coverage.size,
  "diagram tasks checked, including all played positions",
);
