import { consequence } from "./consequences.js";
import { Chess } from "chess.js";
import { follow, tactics } from "./tactics.js";
import { value } from "./engine.js";

const moves = (g) => g.moves({ verbose: true });
const lan = (m) => m.lan;
const checkmates = (g) => g.moves().some((s) => s.endsWith("#"));
export function mateWithin(g, n) {
  if (g.isGameOver() || n < 1) return [];
  return moves(g)
    .filter((m) => {
      if (m.san.endsWith("#")) return true;
      if (n === 1) return false;
      g.move(m);
      const forced =
        !g.isGameOver() &&
        g.moves().every((r) => {
          g.move(r);
          const yes = !g.isGameOver() && checkmates(g);
          g.undo();
          return yes;
        });
      g.undo();
      return forced;
    })
    .map(lan);
}
function promotes(g, n) {
  if (g.isGameOver() || !n) return [];
  return moves(g)
    .filter((m) => {
      g.move(m);
      const yes = m.promotion
        ? !g.isDraw() &&
          !moves(g).some((r) => r.to === m.to || r.san.endsWith("#"))
        : n > 1 &&
          !g.isGameOver() &&
          g.moves().every((r) => {
            const reply = g.move(r);
            const ok = !reply.promotion && promotes(g, n - 1).length > 0;
            g.undo();
            return ok;
          });
      g.undo();
      return yes;
    })
    .map(lan);
}
function safe(m) {
  const next = new Chess(m.after);
  return (
    !next.isDraw() &&
    !moves(next).some(
      (r) =>
        r.san.endsWith("#") ||
        (r.captured &&
          value[r.captured] >= 3 &&
          (!new Chess(r.after).isAttacked(r.to, m.color) ||
            value[r.piece] < value[r.captured])),
    )
  );
}
export function solve(task, history = []) {
  const { kind: id, fen } = task,
    g = new Chess(fen);
  for (const m of history) g.move(m);
  const ply = history.length,
    legal = moves(g);
  let accepted = [];
  const single = (moves) => ({ moves, complete: moves });
  if (id === "status")
    return single([
      g.isCheckmate()
        ? "mate"
        : g.isStalemate()
          ? "stale"
          : g.inCheck()
            ? "check"
            : "free",
    ]);
  if (id === "recognise") {
    const own = g
      .board()
      .flat()
      .filter((p) => p?.color === g.turn());
    const k = own.find((p) => p.type === "k").square;
    const enemy = g.turn() === "w" ? "b" : "w";
    for (const p of own.filter((p) => p.type !== "k")) {
      if (
        g
          .attackers(k, enemy)
          .some((a) => g.attackers(p.square, enemy).includes(a))
      )
        return single(["fork"]);
      const copy = new Chess(fen);
      copy.remove(p.square);
      if (
        !g.inCheck() &&
        copy.inCheck() &&
        !legal.some((m) => m.from === p.square)
      )
        return single(["pin"]);
    }
    return single([]);
  }
  if (ply % 2) return single(legal.map(lan));
  if (["stopFork", "savePiece", "unpin", "defend"].includes(id))
    return defensive(task, g, legal);
  if (id === "checkReply") return single(g.inCheck() ? legal.map(lan) : []);
  if (["loose", "fork", "pin", "skewer", "discovery"].includes(id)) {
    const options = tactics(fen, id);
    if (ply)
      return single(
        follow(g.fen(), options.find((x) => x.move === history[0]).target),
      );
    accepted = options.map((x) => x.move);
    return ["pin", "loose"].includes(id)
      ? single(accepted)
      : { moves: accepted, complete: [] };
  }
  if (["support", "race"].includes(id)) {
    accepted = promotes(g, (id === "race" ? 2 : 3) - ply / 2);
    return {
      moves: accepted,
      complete: accepted.filter((m) => m.length === 5),
    };
  }
  if (id === "hold") {
    const immediate = legal.filter((m) => new Chess(m.after).isDraw()).map(lan);
    const moves = legal
      .filter((m) => {
        if (immediate.includes(m.lan)) return true;
        if (ply) return false;
        const next = new Chess(m.after);
        return (
          !next.isGameOver() &&
          next.moves({ verbose: true }).every((r) => {
            const end = new Chess(r.after);
            return (
              end.isDraw() ||
              end
                .moves({ verbose: true })
                .some((a) => new Chess(a.after).isDraw())
            );
          })
        );
      })
      .map(lan);
    return { moves, complete: immediate };
  }
  if (id === "win") {
    const proof = mateWithin(g, 2);
    return {
      moves: proof.concat(legal.map(lan).filter((x) => !proof.includes(x))),
      complete: legal.filter((m) => m.san.endsWith("#")).map(lan),
      proven: proof.length > 0,
    };
  }
  if (["two", "queenMate"].includes(id))
    return { moves: mateWithin(g, 2 - ply / 2), complete: mateWithin(g, 1) };
  return single(
    legal
      .filter((m) => {
        switch (id) {
          case "centre":
            return (
              m.piece === "p" &&
              ["d4", "e4", "d5", "e5"].includes(m.to) &&
              safe(m) &&
              !new Chess(m.after).isAttacked(m.to, g.turn() === "w" ? "b" : "w")
            );
          case "open":
          case "queenPawn":
          case "queen":
            return (
              "nb".includes(m.piece) && "18".includes(m.from[1]) && safe(m)
            );
          case "castle":
            return m.isKingsideCastle() || m.isQueensideCastle();
          case "threat":
            return safe(m);
          case "opposition": {
            if (m.piece !== "k") return false;
            const next = new Chess(m.after);
            const pieces = next.board().flat().filter(Boolean);
            const k = pieces.find(
              (p) => p.type === "k" && p.color !== m.color,
            ).square;
            const dx = Math.abs(k.charCodeAt(0) - m.to.charCodeAt(0)),
              dy = Math.abs(k[1] - m.to[1]);
            const pawn = pieces.find((p) => p.type === "p").square;
            return (
              dx + dy === 2 &&
              dx * dy === 0 &&
              !next.get(
                String.fromCharCode(
                  (k.charCodeAt(0) + m.to.charCodeAt(0)) / 2,
                ) +
                  (+k[1] + +m.to[1]) / 2,
              ) &&
              next.attackers(pawn, m.color).includes(m.to) &&
              !next.isGameOver()
            );
          }
          case "draw":
            return new Chess(m.after).isDraw();
          case "supported":
            return (
              m.piece === "q" &&
              m.san.endsWith("#") &&
              new Chess(m.after).isAttacked(m.to, m.color)
            );
          default:
            return m.san.endsWith("#");
        }
      })
      .sort((a, b) => development(b) - development(a))
      .map(lan),
  );
}

function development(m) {
  return ["f3", "c3", "f6", "c6", "c4", "c5"].includes(m.to) ? 1 : 0;
}

// For defensive exercises the objective is explicitly limited to this exchange.
function defensive(task, g, legal) {
  const accepted = [],
    failures = {};
  for (const m of legal) {
    const next = new Chess(m.after);
    let danger;
    if (!next.isGameOver()) {
      if (task.kind === "defend") {
        danger = next
          .moves({ verbose: true })
          .find((r) => r.san.endsWith("#"))?.san;
      } else {
        const problem = consequence(m, 1);
        if (problem) danger = next.move(problem.reply).san;
        else if (task.kind === "stopFork") {
          const fork = tactics(m.after, "fork", true)[0];
          if (fork)
            danger =
              next.move(fork.move).san + " mit Angriff auf " + fork.target;
        }
      }
    }
    if (danger) failures[m.lan] = m.san + " erlaubt " + danger + ".";
    else accepted.push(m.lan);
  }
  return { moves: accepted, complete: accepted, failures };
}

// Test the actual threat. Clear en passant, which expires after a pass.
// The synthetic turn is only for finding a threat, never committed to play.
export function openingObjective(kind, fen) {
  if (kind === "threat") {
    const g = new Chess(fen);
    if (g.inCheck()) return [];
    const parts = fen.split(" ");
    parts[1] = parts[1] === "w" ? "b" : "w";
    parts[3] = "-";
    if (!checkmates(new Chess(parts.join(" ")))) return [];
  }
  return solve({ kind, fen }).moves;
}
