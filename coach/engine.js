import { Chess } from "chess.js";
const value = { p: 100, n: 315, b: 330, r: 500, q: 900, k: 0 };
const square = (i) => "abcdefgh"[i % 16] + (8 - (i >> 4));
function score(game) {
  let total = 0;
  for (const p of game.board().flat()) {
    if (!p) continue;
    const x = p.square.charCodeAt(0) - 97,
      y = p.color === "w" ? p.square[1] - 1 : 8 - p.square[1];
    const center = 7 - Math.abs(3.5 - x) - Math.abs(3.5 - y);
    const bonus = {
      p: y * 5 + (x === 3 || x === 4 ? Math.min(y, 3) * 10 : 0),
      n: center * 7,
      b: center * 3 + (y ? 12 : 0),
      q: center,
      r: y === 6 ? 15 : 0,
      k: y === 0 && (x === 6 || x === 2) ? 38 : -y * 10,
    };
    total +=
      (p.color === game.turn() ? 1 : -1) * (value[p.type] + bonus[p.type]);
  }
  return total;
}
// Use chess.js 1.4's internal 0x88 moves in the search to avoid SAN generation per node.
function search(game, depth, alpha, beta, root) {
  const moves = game._moves();
  if (!moves.length) return game.inCheck() ? -50000 - depth : 0;
  if (game.isInsufficientMaterial() || game.isDrawByFiftyMoves()) return 0;
  if (depth <= 0) {
    const base = score(game);
    if (depth <= -2 || base >= beta) return base;
    alpha = Math.max(alpha, base);
  }
  moves.sort((a, b) => (value[b.captured] || 0) - (value[a.captured] || 0));
  for (const m of moves) {
    if (depth <= 0 && !m.captured && !m.promotion) continue;
    game._makeMove(m);
    const result = -search(game, depth - 1, -beta, -alpha);
    game._undoMove();
    if (result > alpha) {
      alpha = result;
      if (root)
        root.move = {
          from: square(m.from),
          to: square(m.to),
          promotion: m.promotion,
        };
    }
    if (alpha >= beta) break;
  }
  return alpha;
}
export function suggest(fen, depth = 3) {
  const root = {};
  search(new Chess(fen), depth, -Infinity, Infinity, root);
  return root.move;
}
