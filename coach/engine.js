import { Chess } from "chess.js";
export const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export function rank(fen) {
  const game = new Chess(fen);
  return game
    .moves({ verbose: true })
    .map((m) => {
      const next = new Chess(m.after);
      const exposed =
        next.isAttacked(m.to, next.turn()) && !next.isAttacked(m.to, m.color);
      const loss = next
        .moves({ verbose: true })
        .reduce((max, r) => Math.max(max, value[r.captured] || 0), 0);
      const center = ["e4", "d4", "d5", "e5", "c3", "f3", "c6", "f6"].includes(
        m.to,
      );
      return {
        move: m.lan,
        score:
          (value[m.captured] || 0) +
          (m.promotion ? value[m.promotion] - 1 : 0) -
          loss -
          (exposed ? value[m.piece] * 0.25 : 0) +
          (center ? 0.45 : 0) +
          ("nb".includes(m.piece) && "18".includes(m.from[1]) ? 0.35 : 0) +
          (m.isKingsideCastle() ? 0.8 : 0),
        mate: m.san.endsWith("#"),
        loss,
      };
    })
    .sort((a, b) => b.score - a.score);
}
export function choose(list, level, random = Math.random) {
  if (level > 1) return list.find((x) => x.mate)?.move || list[0]?.move;
  const pool = list
    .filter((x) => !x.mate && x.score >= list[0].score - 1.6 && x.loss < 9)
    .slice(0, 6);
  return pool[Math.floor(random() * pool.length)]?.move || list[0]?.move;
}
export function suggest(fen, depth = 3) {
  return choose(rank(fen), depth);
}
