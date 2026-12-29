import { Chess } from "chess.js";
import {
  create,
  empty,
  parse,
  scene,
  type Board,
  type Project,
} from "../model.ts";
import rows from "./mates.json" with { type: "json" };

export const colors = {
  ...empty().layout.palette,
  threat: "#bd4800",
  solution: "#116637",
  candidate: "#9b6800",
};
export function germanMoves(line: string) {
  return line.replace(
    /[KQRBN]/g,
    (k) => ({ K: "K", Q: "D", R: "T", B: "L", N: "S" })[k]!,
  );
}
export function mateProject() {
  const p = empty();
  p.layout.palette = colors;
  p.decks = [1, 2].map((n) => ({
    id: "mate" + n,
    name: "Mate in " + n,
    target: "Mate",
    color: n === 1 ? "#126758" : "#6035a5",
  }));
  p.cards = rows.map(({ id, fen, setup, solution, rating }, i) => {
    const game = new Chess(fen);
    game.move(setup);
    const two = solution.length === 3,
      n = two ? 2 : 1,
      white = game.turn() === "w",
      deck = "mate" + n;
    const c = create("diagram", deck),
      board = scene(game.fen());
    board.orientation = white ? "white" : "black";
    board.kind = "playable";
    c.front = [board];
    const back = structuredClone(board);
    const moves = solution.map((uci, index) => {
      const m = game.move(uci);
      back.marks.push({
        from: m.from,
        to: m.to,
        shape: m.piece === "n" ? "bent" : "arrow",
        role: "solution",
        stage: 4,
      });
      return m.san;
    });
    if (!game.isCheckmate()) throw Error("Invalid mate " + id);
    c.back = [back];
    c.move = moves[0];
    c.id = "lichess-" + id;
    c.source = "https://lichess.org/training/" + id;
    c.module = "Mate";
    c.objective = "Mate in " + n;
    c.prerequisites = "Check, legal moves";
    c.difficulty = two ? 3 : 2;
    c.editions = [
      { deck, order: (i % 20) + 1, level: c.difficulty, points: c.difficulty },
    ];
    c.question = {
      de: (white ? "Weiß" : "Schwarz") + " am Zug. Matt in " + n + "?",
      en: (white ? "White" : "Black") + " to move. Mate in " + n + "?",
    };
    const line = moves.join(" ");
    c.answer = {
      en: line,
      de: germanMoves(line),
    };
    const king = game.findPiece({ color: game.turn(), type: "k" })[0];
    c.explanation = two
      ? {
          de:
            germanMoves(moves[1]) +
            " ist erzwungen. Der König auf " +
            king +
            " hat danach keine Rettung gegen " +
            germanMoves(moves[2]) +
            ".",
          en:
            moves[1] +
            " is forced. The king on " +
            king +
            " cannot escape " +
            moves[2] +
            ".",
        }
      : {
          de:
            "Der König auf " +
            king +
            " kann weder fliehen noch das Schach abwehren.",
          en:
            "The king on " +
            king +
            " has no escape. The check cannot be stopped.",
        };
    c.asOf = "Lichess CC0 · " + rating;
    return c;
  });
  return parse(p);
}
export const puzzles = rows;
type Mark = Board["marks"][number];
const mark = (
  from: string,
  role: Mark["role"],
  to?: string,
  bent = false,
): Mark => ({
  from,
  role,
  to,
  stage: 4,
  shape: to
    ? bent
      ? "bent"
      : "arrow"
    : role === "candidate"
      ? "circle"
      : "square",
});
const cases: [string, string, string, Mark[]][] = [
  [
    "Feld",
    "Square",
    "8/8/8/8/8/8/8/8",
    [
      mark("d4", "focus"),
      mark("d4", "candidate"),
      mark("e5", "correct"),
      mark("a2", "incorrect"),
    ],
  ],
  [
    "Springer",
    "Knight",
    "8/8/8/8/3N4/8/8/8",
    [mark("d4", "solution", "f5", true)],
  ],
  [
    "Gabel",
    "Fork",
    "8/8/2r1q3/8/3N4/8/8/8",
    [mark("d4", "threat", "c6", true), mark("d4", "threat", "e6", true)],
  ],
  [
    "Zugfolge",
    "Sequence",
    "8/6p1/8/8/8/8/4P3/8",
    [
      mark("e2", "solution", "e4"),
      mark("g7", "solution", "g5"),
      mark("e4", "solution", "e5"),
    ],
  ],
  [
    "Ebenen",
    "Layers",
    "8/8/2r1q3/8/3N4/8/1B3B2/8",
    [
      mark("b2", "defense", "d4"),
      mark("f2", "defense", "d4"),
      mark("d4", "threat", "c6", true),
      mark("d4", "threat", "e6", true),
      mark("d4", "focus"),
      mark("d4", "candidate"),
      mark("a3", "correct"),
      mark("a6", "incorrect"),
      mark("d4", "solution", "f5", true),
    ],
  ],
];
export function diagrams() {
  const p = empty();
  p.layout.palette = colors;
  p.decks[0].name = "Diagram lab";
  p.cards = cases.flatMap(([de, en, fen, marks], i) =>
    ["white", "black"].map((orientation, j) => {
      const board = scene(fen);
      board.orientation = j ? "black" : "white";
      const c = create("diagram");
      c.id = "vis-" + i + "-" + orientation;
      c.objective = "Diagram " + (i + 1);
      c.question = {
        en: "Diagram key · " + en,
        de: "Zeichenerklärung · " + de,
      };
      c.front = [board];
      c.back = [{ ...board, marks }];
      const line = marks
        .map((m) => m.from + (m.to ? "–" + m.to : ""))
        .join(" · ");
      c.answer = { en: line, de: line };
      c.explanation = {
        en: "Read the marks from your side.",
        de: "Lies die Zeichen aus deiner Sicht.",
      };
      return c;
    }),
  );
  return parse(p);
}
export function addMates(p: Project) {
  const source = mateProject();
  const ids = new Set(p.cards.map((c) => c.id));
  const decks = new Set(p.decks.map((d) => d.id));
  if (
    source.decks.some((d) =>
      p.decks.some(
        (old) =>
          old.id === d.id && (old.name !== d.name || old.target !== d.target),
      ),
    ) ||
    source.cards.some((c) =>
      p.cards.some((old) => old.id === c.id && old.source !== c.source),
    )
  )
    throw Error(
      "Mate IDs already in use. Rename the conflicting cards or decks first.",
    );
  p.decks.push(...source.decks.filter((d) => !decks.has(d.id)));
  const cards = source.cards.filter((c) => !ids.has(c.id));
  p.cards.push(...cards);
  return cards.length;
}
