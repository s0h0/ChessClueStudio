import { scene } from "./model.ts";
export const puzzles = [
  {
    name: "Blickwechsel",
    q: "Finde c6 aus Sicht von Schwarz.",
    hint: "Die a-Linie ist jetzt rechts. Gehe von dort zwei Linien nach links.",
    ex: "Die c-Linie trifft die sechste Reihe. Auch beim Drehen behält jedes Feld seinen Namen.",
    fen: "8/8/8/8/8/8/8/8 b - - 0 1",
    targets: ["c6"],
  },
  {
    name: "Springerjagd",
    q: "Welche zwei Figuren greift der Springer an?",
    hint: "Zähle zwei Felder gerade und eines zur Seite.",
    ex: "Von e4 erreicht der Springer den Turm auf c5 und den Läufer auf f6. Der Bauer auf g4 steht sicher.",
    fen: "8/8/5b2/2r5/4N1p1/8/8/8 w - - 0 1",
    targets: ["c5", "f6"],
  },
  {
    name: "Rettungszug",
    q: "Wo kann der Läufer das Turmschach abwehren?",
    hint: "Der Bauer auf d5 versperrt eine Diagonale. Suche ein freies Feld auf der e-Linie.",
    ex: "Le2 blockiert die e-Linie zwischen Turm und König.",
    fen: "k3r3/8/8/3p4/2B5/8/8/4K3 w - - 0 1",
    targets: ["e2"],
  },
];

export function trialBoard(index: number) {
  const b = scene(puzzles[index].fen);
  if (!index) b.orientation = "black";
  if (index === 2) b.kind = "playable";
  return b;
}
export function trialMarks(index: number, picked?: string[]) {
  const t = puzzles[index],
    board = trialBoard(index),
    done = !picked;
  board.marks = (picked ?? t.targets).map((from) => ({
    from,
    role: done ? "solution" : "focus",
    shape: "square",
    stage: 0,
  }));
  if (done && index === 2)
    board.marks.push({
      from: "c4",
      to: "e2",
      shape: "arrow",
      role: "solution",
      stage: 4,
    });
  if (done && index === 1)
    for (const to of t.targets)
      board.marks.push({
        from: "e4",
        to,
        shape: "bent",
        role: "solution",
        stage: 4,
      });
  return board.marks;
}
