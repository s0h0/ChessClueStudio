// Feed a prefix of the official CC0 CSV on stdin. The first ply sets up the puzzle.
import { Chess } from "chess.js";
import { createInterface } from "node:readline";
import Papa from "papaparse";
import { writeFileSync } from "node:fs";
const out = [],
  seen = new Set(),
  counts = new Map();
for await (const line of createInterface({ input: process.stdin })) {
  const [id, fen, moves, rating, , popularity, , tags] =
    Papa.parse(line).data[0] ?? [];
  const n = tags?.split(" ").includes("mateIn1")
    ? 1
    : tags?.split(" ").includes("mateIn2")
      ? 2
      : 0;
  if (
    !n ||
    !/^\d+$/.test(rating) ||
    !/^\d+$/.test(popularity) ||
    out.some((row) => row.id === id) ||
    +popularity < 85 ||
    !/^\w{5}$/.test(id)
  )
    continue;
  const [setup, ...solution] = moves.split(" ");
  if (solution.length !== 2 * n - 1 || solution.some((s) => s.length !== 4))
    continue;
  const game = new Chess(fen);
  game.move(setup);
  const start = game.fen(),
    key = n + game.turn();
  if (counts.get(key) >= 10 || seen.has(start.split(" ").slice(0, 4).join(" ")))
    continue;
  if (n === 2 && game.moves().some((m) => m.endsWith("#"))) continue;
  const san = solution.map((m) => game.move(m).san);
  if (!game.isCheckmate() || !san[0].match(/[+#]$/)) continue;
  game.load(start);
  game.move(solution[0]);
  if (n === 2 && game.moves().length !== 1) continue;
  counts.set(key, (counts.get(key) ?? 0) + 1);
  seen.add(start.split(" ").slice(0, 4).join(" "));
  out.push({ id, fen, setup, solution, rating: +rating });
  if (out.length === 40) break;
}
if (out.length !== 40) throw Error("Supply more puzzle rows");
writeFileSync(
  "src/learning/mates.json",
  JSON.stringify(
    out.sort(
      (a, b) => a.solution.length - b.solution.length || a.rating - b.rating,
    ),
    null,
    2,
  ) + "\n",
);
