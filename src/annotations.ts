import type { Board, Project } from "./model.ts";

export type Role = Board["marks"][number]["role"];
type Style = {
  meaning: string;
  color: string;
  cue: string;
  dash?: string;
  badge?: string;
  migration: string;
};
export const legend: Record<Role, Style> = {
  focus: {
    meaning: "Fokus",
    color: "#1266ab",
    cue: "Blau gestrichelter Feldrahmen",
    migration: "Blau → Fokus",
  },
  candidate: {
    meaning: "Hinweis",
    color: "#a45b00",
    cue: "Gelber Feldrahmen oder orangefarbener Pfeil",
    dash: ".18 .09",
    migration: "Orange → Hinweis",
  },
  legal: {
    meaning: "Erlaubtes Feld",
    color: "#00685b",
    cue: "Punkt",
    badge: "dot",
    migration: "Grün → erlaubtes Feld",
  },
  threat: {
    meaning: "Gefahr",
    color: "#ba2042",
    cue: "Striche und !",
    badge: "!",
    dash: ".24 .08",
    migration: "Rot oder Pink → Gefahr",
  },
  defense: {
    meaning: "Verteidigung",
    color: "#7232ad",
    cue: "Punktlinie und Schild",
    badge: "shield",
    dash: ".08 .065",
    migration: "Rolle beibehalten",
  },
  correct: {
    meaning: "Richtig",
    color: "#197337",
    cue: "Häkchen",
    badge: "✓",
    migration: "Nur in der Auflösung",
  },
  incorrect: {
    meaning: "Falsch",
    color: "#af301b",
    cue: "Kreuz",
    badge: "×",
    migration: "Nur in der Auflösung",
  },
  solution: {
    meaning: "Lösung",
    color: "#5732a0",
    cue: "Nummerierte Pfeile oder Häkchen",
    migration: "Zugreihenfolge beibehalten",
  },
  neutral: {
    meaning: "Neutral",
    color: "#384553",
    cue: "durchgehende Kontur",
    migration: "Wheat, Cornsilk und Coral neutral erhalten",
  },
};
export const defaultPalette = Object.fromEntries(
  Object.entries(legend).map(([role, style]) => [role, style.color]),
) as Project["layout"]["palette"];
const legacyColors: Record<string, Role> = {
  blue: "focus",
  dodgerblue: "focus",
  bluedark: "focus",
  red: "threat",
  darkred: "threat",
  indianred: "threat",
  indianre: "threat",
  pink: "threat",
  deeppink: "threat",
  orange: "candidate",
  green: "legal",
  limegreen: "legal",
  wheat: "neutral",
  cornsilk: "neutral",
  coral: "neutral",
};
export function legacyRole(name: string) {
  const key = name.trim().toLowerCase();
  return Object.hasOwn(legacyColors, key) ? legacyColors[key] : undefined;
}
export function displayedMarks(board: Board, stage: number) {
  return board.marks.filter(
    (m) =>
      m.stage <= stage &&
      (stage >= 4 || !["correct", "incorrect", "solution"].includes(m.role)),
  );
}
export function pieceOpacity(styles = "") {
  const result: Record<string, number> = {};
  for (const item of styles.split("##")) {
    const found = item.match(/^([a-h][1-8]),p,opacity,(0\.\d+|1)$/i);
    if (found && Number(found[2]) >= 0.1) result[found[1]] = Number(found[2]);
  }
  return result;
}

// In the legacy style vocabulary "p" is the piece layer (including queens).
// Only the first board with the original placement owns those style attributes.
export function originalOpacity(
  raw: Record<string, string> | undefined,
  board: Board,
  back: boolean,
  index: number,
) {
  if (!raw || index !== 0) return {};
  const fen = back ? raw.AnswearFEN : raw.QuestionFEN;
  if (!fen || fen.split(" ")[0] !== board.fen.split(" ")[0]) return {};
  return pieceOpacity(back ? raw.AnswerFenStyle : raw.QuestionFenStyle);
}
