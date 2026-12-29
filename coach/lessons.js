import { Chess } from "chess.js";
import course from "./course.json" with { type: "json" };
import academy from "../src/learning/mates.json" with { type: "json" };
import { positions } from "../src/pool/positions.ts";
import { drills } from "./drills.js";
import { motifs } from "./tactics.js";
export const paths = {
  guided: ["mixed", ...Object.keys(motifs)],
  free: ["mixed"],
  tactics: [
    "loose",
    "fork",
    "pin",
    "skewer",
    "discovery",
    "recognise",
    "defend",
    "mate",
  ],
  defense: [
    "stopFork",
    "savePiece",
    "unpin",
    "defend",
    "checkReply",
    "hold",
    "draw",
  ],
  opening: ["centre", "open", "queenPawn", "castle", "queen", "threat"],
  ending: [
    "hold",
    "opposition",
    "support",
    "draw",
    "race",
    "queenMate",
    "win",
    "rook",
    "stale",
  ],
  lab: ["status", "mate", "back", "supported", "rook", "two", "defend"],
};
export function topics(mode) {
  return paths[mode].map((id) => [
    id,
    course[id]?.[0] || "Gemischte Grundlagen",
  ]);
}
const swap = (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
export function perspective(fen, side) {
  const [board, turn, rights, ep, ...counts] = fen.split(" ");
  if (turn === side) return fen;
  return [
    board.split("/").reverse().join("/").replace(/[a-z]/gi, swap),
    side,
    rights.replace(/[a-z]/gi, swap).split("").sort().join(""),
    ep.replace(/[36]/, (n) => 9 - n),
    ...counts,
  ].join(" ");
}
const black = {
  centre: ["e4", "d4", "Nf3", "c4"],
  open: ["e4 e5 Nf3", "e4 e5 Bc4", "e4 e5 Nc3", "e4 e5 Nf3 Nc6 Bb5"],
  queenPawn: ["d4 d5 c4", "d4 d5 Nf3", "d4 d5 Bf4", "d4 d5 c4 e6 Nc3"],
  castle: [
    "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Nc3",
    "d4 d5 Nf3 Nf6 g3 e6 Bg2 Be7 O-O",
    "e4 c5 Nf3 d6 Be2 Nc6 Nc3 Nf6 O-O g6 d3 Bg7 h3",
    "c4 e5 Nc3 Nf6 g3 Bc5 Bg2",
  ],
  queen: ["e4 c5 Nf3", "d4 Nf6 c4", "e3 d5 d4", "c4 c5 Nc3"],
};
function position(key, player, id, index) {
  const [type, n] = key.split(":");
  const g = new Chess();
  if (type === "moves") {
    const line = player === "b" && black[id] ? black[id][index] : n;
    for (const move of line.split(" ").filter(Boolean)) g.move(move);
  } else if (type === "academy") {
    const row = academy.find((r) => r.id === n);
    g.load(row.fen);
    g.move(row.setup);
  } else if (["two", "status"].includes(type)) {
    g.load(positions.find((p) => p[1] === type && p[2] === +n)[3]);
  } else if (drills[type]) g.load(drills[type][n].fen);
  else {
    g.clear();
    for (const [p, f, r] of key.split(" "))
      g.put(
        { type: p.toLowerCase(), color: p === p.toLowerCase() ? "b" : "w" },
        f + r,
      );
  }
  return perspective(g.fen(), player);
}
export function lesson({ topic: id, stage, mode }, player) {
  if (["guided", "free"].includes(mode)) return null;
  const [title, goal, direction, relationship, why, instead, keys] = course[id];
  const key = keys[stage],
    fen = position(key, player, id, +stage);
  const choices =
    id === "status"
      ? {
          check: "Schach mit Ausweg",
          mate: "Matt",
          stale: "Patt",
          free: "Nichts davon",
        }
      : id === "recognise"
        ? { fork: "Gabel", pin: "Fesselung", skewer: "Spieß" }
        : null;
  return {
    id: "coach." + id + "." + stage + "." + player,
    revision: 2,
    kind: id,
    fen,
    player,
    title,
    goal,
    whyStart: goal,
    why,
    instead,
    objectiveId:
      {
        pin: "M05.pin",
        stopFork: "M05.fork",
        savePiece: "M04.defend",
        unpin: "M05.pin",
        checkReply: "M03.save",
        win: "M07.mate",
        fork: "M05.fork",
        status: "M03.status",
        draw: "M03.save",
        hold: "M03.save",
        opposition: "M07.promote",
        support: "M07.promote",
        race: "M07.promote",
        defend: "M03.save",
        threat: "M03.save",
      }[id] ||
      (mode === "opening"
        ? "M06.develop"
        : paths.lab.includes(id) || id === "queenMate"
          ? "M07.mate"
          : "M04.attack"),
    prerequisites: ["M02.move", "M03.danger"],
    difficulty: choices
      ? "D1"
      : [
            "two",
            "win",
            "queenMate",
            "support",
            "fork",
            "skewer",
            "discovery",
          ].includes(id)
        ? "D4"
        : "D2",
    instructionalStage: ["P1", "P2", "P3", "P5"][stage],
    choices,
    hints: [direction, relationship, "Prüfe noch einmal alle Auswege."],
    provenance:
      player === "b" && black[id]
        ? "moves:" + black[id][stage]
        : key.includes(":")
          ? key
          : "ChessClue synthetic",
    policy: id,
    defence: "all legal replies within horizon",
    review: "preview",
  };
}
export const pairs = {
  fork: "stopFork",
  pin: "unpin",
  loose: "savePiece",
  mate: "defend",
  back: "defend",
  supported: "defend",
  two: "defend",
  support: "hold",
  rook: "checkReply",
};
export function modeFor(kind) {
  return Object.keys(paths).find(
    (m) => !["guided", "free"].includes(m) && paths[m].includes(kind),
  );
}
export function activity(kind, side, stage = "1") {
  return lesson({ topic: kind, stage, mode: modeFor(kind) }, side);
}
