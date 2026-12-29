import { Chess } from "chess.js";
import { parse } from "@mliebelt/pgn-parser";
export const positionKey = (fen) => fen.split(" ").slice(0, 4).join(" ");
export function repertoire(text, name = "Mein Repertoire") {
  if (new TextEncoder().encode(text).length > 2097152)
    throw Error("Maximal 2 MiB");
  const games = parse(text, { startRule: "games" });
  if (!games.length || games.length > 500)
    throw Error("1 bis 500 Partien erlaubt");
  const graph = {},
    roots = [];
  let count = 0;
  function visit(moves, fen, depth) {
    if (depth > 12) throw Error("Zu viele Untervarianten");
    const g = new Chess(fen);
    for (const node of moves) {
      if (++count > 20000 || g.isGameOver())
        throw Error("Zu viele oder ungültige Züge");
      const before = g.fen();
      for (const branch of node.variations || [])
        visit(branch, before, depth + 1);
      const m = g.move(node.notation.notation, { strict: true });
      const row = (graph[positionKey(before)] ??= []);
      if (!row.includes(m.lan)) row.push(m.lan);
    }
  }
  for (const game of games) {
    if (
      !game.moves.length ||
      game.messages?.some((m) => m.severity === "error")
    )
      throw Error("Ungültige Partie");
    const root = new Chess(game.tags?.FEN).fen();
    if (!roots.includes(root)) roots.push(root);
    visit(game.moves, root, 0);
  }
  return { name, graph, roots, revision: 1 };
}
const books = {
  open: repertoire(
    "1. e4 e5 2. Nf3 Nc6 (2... Nf6 3. Nxe5 d6) 3. Bc4 (3. Bb5 a6 4. Ba4 Nf6) Bc5 4. O-O Nf6 5. d3 d6 6. Nc3 O-O *",
    "Offenes Spiel",
  ),
  queenPawn: repertoire(
    "1. d4 d5 2. c4 (2. Nf3 Nf6 3. Bf4 e6) e6 (2... c6 3. Nc3 Nf6) 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 h6 *",
    "Damenbauernspiel",
  ),
};
const alternatives = repertoire(
  "1. e4 (1. d4 Nf6 (1... d5 2. Bf4 (2. c4 dxc4 3. e4 e5) Nf6) 2. c4 e6) (1. Nf3 d5) c5 (1... e5 2. Bc4 (2. Nf3 d6 (2... Nc6 3. d4 exd4 (3... Nf6) 4. Nxd4 Nf6) 3. d4 Nd7) Nf6) 2. Nf3 d6 *",
);
export function selectBook(o, imports) {
  return (
    imports.find((b) => b.id === o.book) ||
    books[
      o.book === "queenPawn" || (o.book === "auto" && o.topic === "queenPawn")
        ? "queenPawn"
        : "open"
    ]
  );
}
export function openingChoices(o, book, fen, ply) {
  if (!book || o.opening === "free" || ply >= Number(o.depth)) return [];
  return book.graph[positionKey(fen)] || [];
}
export function bookReply(o, book, fen, ply, rng = Math.random) {
  const line = openingChoices(o, book, fen, ply);
  if (!line.length) return;
  const deviations = (alternatives.graph[positionKey(fen)] || []).filter(
    (m) => !line.includes(m),
  );
  const choices =
    o.opening === "deviate" &&
    deviations.length &&
    +o.deviations &&
    rng() < 1 / +o.deviations
      ? deviations
      : line;
  return choices[Math.floor(rng() * choices.length)];
}
