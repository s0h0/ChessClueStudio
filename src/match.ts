import { scene } from "./model.ts";
import type { Board } from "./model.ts";
export const rounds = 5;
export const isSquare = (s: unknown): s is string =>
  typeof s === "string" && /^[a-h][1-8]$/.test(s);
export function lesson(seed: number, round: number) {
  const mirror = (seed & (1 << round)) !== 0;
  const sq = (s: string) =>
    mirror ? String.fromCharCode(201 - s.charCodeAt(0)) + s[1] : s;
  const tasks = [
    {
      pieces: {},
      from: "",
      to: "b6",
      q: "Finde das Feld " + sq("b6") + ".",
      hint: "Lies zuerst den Buchstaben, dann die Zahl.",
      why: "Die Linie trägt den Buchstaben, die Reihe die Zahl.",
    },
    {
      pieces: { c4: "P", b5: "r", c5: "b" },
      from: "c4",
      to: "b5",
      q: "Was kann der weiße Bauer schlagen?",
      hint: "Ein Bauer schlägt schräg nach vorn.",
      why: "Der Turm steht schräg vor dem Bauern. Der Läufer versperrt ihm den Weg geradeaus.",
    },
    {
      pieces: { b3: "R", b6: "b", d3: "P", f3: "q" },
      from: "b3",
      to: "b6",
      q: "Welche schwarze Figur kann der Turm schlagen?",
      hint: "Prüfe, ob der Weg frei ist.",
      why: "Der Turm erreicht den Läufer auf seiner Linie. Der eigene Bauer blockiert den Weg zur Dame.",
    },
    {
      pieces: { a8: "k", e8: "r", d5: "p", c4: "B", e1: "K" },
      from: "c4",
      to: "e2",
      q: "Wohin muss der Läufer ziehen, um das Schach abzuwehren?",
      hint: "Suche ein erreichbares Feld zwischen Turm und König.",
      why: "Der Läufer blockiert die Turmlinie. Der schwarze Bauer sperrt die andere Diagonale.",
    },
    {
      pieces: { d4: "N", h6: "r", h4: "q" },
      from: "d4",
      to: "f5",
      q: "Wo greift der Springer gleichzeitig Dame und Turm an?",
      hint: "Suche ein Feld, das einen Springersprung von beiden Zielen entfernt ist.",
      why: "Die Gabel trifft beide Figuren. Der Springer braucht nur einen Zug zum Gabelfeld.",
    },
  ];
  const t = tasks[round];
  const cells = Array<string>(64).fill(".");
  for (const [key, piece] of Object.entries(t.pieces)) {
    const s = sq(key);
    cells[(8 - Number(s[1])) * 8 + s.charCodeAt(0) - 97] = piece;
  }
  const fen =
    cells
      .join("")
      .match(/.{8}/g)!
      .join("/")
      .replace(/\.+/g, (v) => String(v.length)) + " w - - 0 1";
  const board = scene(fen);
  if (round === 0) board.orientation = "black";
  if (round === 3) board.kind = "playable";
  const target = sq(t.to);
  const marks: Board["marks"] = [
    { from: target, shape: "square", role: "solution", stage: 4 },
  ];
  if (t.from)
    marks.push({
      from: sq(t.from),
      to: target,
      shape: round === 4 ? "bent" : "arrow",
      role: "solution",
      stage: 4,
    });
  if (round === 4)
    for (const s of ["h4", "h6"])
      marks.push({ from: sq(s), shape: "circle", role: "threat", stage: 4 });
  return { board, target, marks, q: t.q, hint: t.hint, why: t.why };
}
export const score = (seed: number, answers: string[]) =>
  answers.reduce(
    (v, s, i) => v + (s === lesson(seed, i).target ? i + 1 : 0),
    0,
  );
export function challenge(raw: string) {
  const m = /^#spielen\/v1\/(\d{1,2})\/([01]{5})$/.exec(raw);
  if (!m || Number(m[1]) > 31) return;
  return {
    seed: Number(m[1]),
    points: [...m[2]].reduce((n, v, i) => n + (i + 1) * Number(v), 0),
  };
}
export function invite(raw: string) {
  return /^#spielen\/live\/([a-f0-9]{32})$/.exec(raw)?.[1];
}
