// Review evidence only: constrained movement on explicitly partial teaching boards.
// Run from the repository root: node docs/reviews/deck-03-check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Chess } from "chess.js";

const master = JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8"));
const deck = master.cards.filter((c) =>
  c.editions.some((e) => e.deck === "mini-03"),
);
const exercises = deck.filter((c) => !["rules", "creative"].includes(c.kind));
const card = (n) =>
  exercises.find((c) => c.id === `M03-mini-${String(n).padStart(3, "0")}`);
const checked = new Set();
const board = (n, colour = "w", replacement) => {
  checked.add(n);
  const fen = replacement ?? card(n).front[0].fen;
  assert.equal(card(n).front[0].kind, "teaching");
  // These diagrams deliberately omit kings. FEN turn is not the task actor.
  return new Chess(fen.replace(/ [wb] /, ` ${colour} `), {
    skipValidation: true,
  });
};
const moves = (b, from) =>
  b.moves({ verbose: true }).filter((m) => !from || m.from === from);
const can = (b, from, to) => moves(b, from).some((m) => m.to === to);
const expectMove = (n, from, to, expected = true, colour = "w") =>
  assert.equal(
    can(board(n, colour), from, to),
    expected,
    `${n}: ${from}-${to}`,
  );
const targets = (n, from, expected, colour = "w", captureOnly = false) => {
  const actual = moves(board(n, colour), from)
    .filter((m) => !captureOnly || m.captured)
    .map((m) => m.to);
  assert.deepEqual(actual.sort(), [...expected].sort(), `Targets ${n}`);
};
const sequence = (n, path) => {
  let b = board(n);
  for (const [from, to] of path) {
    assert.ok(can(b, from, to), `${n}: sequence ${from}-${to}`);
    b.move({ from, to });
    b = new Chess(b.fen().replace(/ b /, " w "), { skipValidation: true });
  }
};

// Single moves must end on exactly the printed solution position.
function result(n, from, to, colour = "w") {
  const b = board(n, colour);
  b.move({ from, to });
  assert.equal(
    b.fen().split(" ")[0],
    card(n).back[0].fen.split(" ")[0],
    "Result " + n,
  );
}
result(1, "c2", "c3");
result(61, "c2", "c5");
result(62, "c2", "e2");
expectMove(2, "c2", "e4", false);
for (const to of ["c4", "e2"]) expectMove(2, "c2", to);
assert.deepEqual(
  card(63)
    .front[0].marks.filter((m) => m.to && can(board(63), m.from, m.to))
    .map((m) => m.letter),
  ["A", "C"],
);
result(77, "a1", "a5");
expectMove(3, "a1", "d4", false);
sequence(3, [
  ["a1", "a4"],
  ["a4", "d4"],
]);
for (const to of ["e8", "e1", "a5", "h5"]) expectMove(4, "e5", to);
result(5, "b2", "c3");
result(64, "b2", "e5");
expectMove(6, "b2", "b4", false);
result(6, "b2", "d4");
expectMove(65, "b2", "b5", false);
expectMove(65, "b2", "e5");
result(66, "c1", "e3");
for (const m of moves(board(7), "a1"))
  assert.equal(new Chess().squareColor(m.to), "dark");
for (const to of ["a8", "h7", "b1", "h1"]) expectMove(8, "e4", to);
result(9, "c3", "c5");
result(67, "c3", "e5");
const sweets = card(10).front[0].marks.filter((m) => m.token === "candy");
assert.equal(sweets.length, 3);
assert.deepEqual(
  sweets.filter((m) => can(board(10), "c3", m.from)).map((m) => m.from),
  ["c5", "a1"],
);
expectMove(68, "b2", "e4", false);
sequence(68, [
  ["b2", "b4"],
  ["b4", "e4"],
]);
function removeBlocker(n, from, to, obstacle) {
  const b = board(n);
  assert.ok(!can(b, from, to));
  b.remove(obstacle);
  assert.ok(can(b, from, to));
  assert.equal(b.fen().split(" ")[0], card(n).back[0].fen.split(" ")[0]);
}
removeBlocker(69, "b2", "f6", "d4");
removeBlocker(78, "b2", "f6", "d4");
result(70, "d3", "a3");
assert.equal(card(70).front[1].fen, card(70).back[0].fen);
result(79, "b3", "e3");
expectMove(79, "b3", "h3", false);
const directions = new Set(
  moves(board(11), "d4").map(
    (m) =>
      `${Math.sign(m.to.charCodeAt(0) - 100)},${Math.sign(Number(m.to[1]) - 4)}`,
  ),
);
assert.equal(directions.size, 8);
expectMove(12, "a1", "h8", false);
assert.equal(can(board(12, "w", card(12).front[1].fen), "a1", "h8"), true);
result(13, "c3", "c4");
result(71, "c3", "d4");
expectMove(72, "c3", "c5", false);
result(72, "c3", "c4");
assert.ok(!board(43).isAttacked("d5", "b"));
assert.ok(!board(73).isAttacked("d5", "b"));
expectMove(43, "d5", "e5", false);
result(43, "d5", "c5");
result(73, "d5", "e5");
targets(14, "a1", ["a2", "b1", "b2"]);
expectMove(15, "d4", "c5", false);
expectMove(15, "d4", "e5");
assert.ok(board(15).isAttacked("c5", "b"));
assert.ok(!board(15).isAttacked("e5", "b"));
expectMove(16, "d4", "d7");
assert.equal(can(board(16, "w", card(16).front[1].fen), "d4", "d7"), false);
result(17, "b2", "c4");
result(74, "b2", "d3");
result(18, "b2", "d3");
expectMove(18, "b2", "d4", false);
result(19, "g1", "f3");
expectMove(75, "g1", "f3", false);
result(75, "g1", "h3");
result(41, "g1", "f3");
result(76, "f6", "d5");
targets(20, "a1", ["b3", "c2"]);
result(21, "c3", "c4");
result(22, "c4", "c3", "b");
expectMove(23, "c3", "c2", false);
result(23, "c3", "c4");
sequence(24, [
  ["g4", "g5"],
  ["g5", "g6"],
]);
targets(25, "d2", ["d3", "d4"]);
targets(26, "e2", []);
expectMove(27, "f2", "f3");
expectMove(27, "f2", "f4", false);
expectMove(28, "h7", "h5", true, "b");
targets(29, "e4", ["d5"]);
targets(29, "e4", ["d5"], "w", true);
targets(30, "d5", ["c4", "e4"], "b", true);
targets(31, "c5", []);
targets(32, "b3", ["b4", "c4"]);
targets(32, "b3", ["c4"], "w", true);
expectMove(33, "a1", "a4");
for (const to of ["a5", "a6"]) expectMove(33, "a1", to, false);
expectMove(34, "a1", "a5");
expectMove(34, "a1", "a7", false);
assert.equal(moves(board(34), "a1").find((m) => m.to === "a5").captured, "b");
assert.equal(
  card(34).front[0].fen,
  card(34).back[0].fen,
  "An attack leaves both pieces in place",
);
for (const to of ["d2", "e3"]) expectMove(35, "c1", to, false);
const diagonal = board(35);
diagonal.remove("d2");
assert.equal(moves(diagonal, "c1").find((m) => m.to === "e3").captured, "r");

assert.ok(can(board(36), "d1", "d6"));
for (const square of ["d2", "d3", "d4", "d5"]) {
  for (const colour of ["w", "b"]) {
    const b = board(36);
    b.put({ type: "n", color: colour }, square);
    assert.equal(can(b, "d1", "d6"), false, `Blocker ${colour} ${square}`);
  }
}
// Contrast the completely blocked pawn with the capture on 029.
assert.deepEqual(
  moves(new Chess(card(42).back[0].fen, { skipValidation: true }), "d3"),
  [],
);
for (const [n, from, colour] of [
  [30, "d5", "b"],
  [32, "b3", "w"],
]) {
  const results = card(n).back;
  assert.equal(results.length, 2);
  for (const [i, to] of (n === 30 ? ["c4", "e4"] : ["b4", "c4"]).entries()) {
    const position = board(n, colour);
    const move = position.move({ from, to });
    assert.equal(results[i].rule, move.captured ? "Schlagen" : "Ziehen");
    assert.equal(results[i].fen.split(" ")[0], position.fen().split(" ")[0]);
  }
}
expectMove(45, "b2", "b7");
expectMove(45, "b2", "f6", false);
expectMove(46, "e4", "c5");
targets(47, "f4", ["g3"], "b", true);
expectMove(47, "f4", "f3", false, "b");
expectMove(48, "c2", "g6", false);

// Alternative pieces start from the same square on the final cards.
for (const [n, piece, from, target, other] of [
  [45, "B", "b2", "f6", "b7"],
  [46, "K", "e4", "f5", "c5"],
]) {
  const game = board(n, "w", card(n).front[0].fen.replace(/[RN]/, piece));
  assert.ok(can(game, from, target) && !can(game, from, other));
  game.move({ from, to: target });
  assert.equal(card(n).back[1].fen.split(" ")[0], game.fen().split(" ")[0]);
}
targets(47, "b7", ["b6", "b5"], "b");
const jumps = card(51).front[0].marks.filter((m) => m.to);
assert.equal(jumps.length, 3);
assert.deepEqual(
  jumps
    .filter(({ from, to }) => {
      const game = board(51);
      game.move({ from, to });
      return can(board(51, "w", game.fen()), to, "d5");
    })
    .map((m) => m.from),
  ["d1"],
);
const ring = card(56)
  .front[0].marks.filter((m) => m.role === "candidate")
  .map((m) => m.from)
  .sort();
assert.deepEqual(
  ["K", "R", "Q"].filter((piece) => {
    const game = board(56);
    game.put({ color: "w", type: piece.toLowerCase() }, "d4");
    return (
      moves(game, "d4")
        .map((m) => m.to)
        .sort()
        .join() === ring.join()
    );
  }),
  ["K"],
);
assert.deepEqual(
  moves(board(57))
    .filter((m) => m.to === "e6")
    .map((m) => m.from),
  ["f4"],
);
assert.deepEqual(
  card(58)
    .front[0].marks.filter((m) => m.to && can(board(58), m.from, m.to))
    .map((m) => m.letter),
  ["B"],
);
targets(59, "a1", ["b1"]);
targets(59, "c1", []);
targets(59, "g1", ["f3", "h3"]);
assert.equal(checked.size, 66);
assert.deepEqual(
  [...checked].sort((a, b) => a - b),
  exercises
    .filter((c) => c.front.length)
    .map((c) => Number(c.id.slice(-3)))
    .sort((a, b) => a - b),
);
assert.equal(exercises.length, 80);
assert.equal(deck.filter((c) => c.kind === "rules").length, 2);
assert.deepEqual(deck.slice(0, 2).map((c) => c.objective), ["Regelkarte", "Geschichtenkarte"]);
assert.equal(deck.filter((c) => c.kind === "creative").length, 1);
assert.deepEqual(
  exercises.slice(-4).map((c) => c.id),
  [45, 46, 47, 48].map((n) => card(n).id),
);
assert.equal(
  deck
    .filter((c) => c.objective !== "Abschluss")
    .reduce((sum, c) => sum + (c.editions[0].points ?? 0), 0),
  207,
);
console.log(
  JSON.stringify(
    {
      deck: "mini-03",
      exercises: exercises.length,
      teachingDiagramsChecked: checked.size,
      result: "pass",
      scope:
        "Specified movement/capture constraints only; not full-position legality or educational approval",
    },
    null,
    2,
  ),
);
