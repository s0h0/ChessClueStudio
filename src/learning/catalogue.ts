import { create, empty, scene, type Card, type Board } from "../model.ts";
export const loc = (de: string, en: string) => ({ de, en });
export const stages = ["P1", "P2", "P3", "P4", "P5"] as const;
export const policy = {
  version: 1,
  size: 5,
  ratio: 0.8,
  minVariants: 3,
  minCorrect: 2,
};
export const groups = [
  ["M01", "Das Brett erkunden", "Explore the chessboard"],
  ["M01", "Figuren kennenlernen", "Meet the pieces"],
  ["M02", "Figuren ziehen", "Master chess moves"],
  ["M04", "Angriff und Verteidigung", "Attack and defend"],
  ["M03", "Den König schützen", "Protect the king"],
  ["M03", "Besondere Regeln", "Special chess rules"],
  ["M05", "Taktische Abenteuer", "Tactical adventures"],
  ["M06 · M07", "Eröffnung und Endspiel", "Opening and endgame"],
  ["M08", "Strategie und gemischte Aufgaben", "Strategy and mixed challenges"],
];
export type Mission = {
  id: string;
  module: string;
  group: number;
  requires: string[];
  title: ReturnType<typeof loc>;
  intro: ReturnType<typeof loc>;
  skills: string[];
  items: string[];
};
export const missions: Mission[] = [];
export const academy = empty();
export const pieces: Record<string, [string, string, string, string]> = {
  K: ["König", "king", "Kreuz", "cross"],
  Q: ["Dame", "queen", "Krone mit Spitzen", "pointed crown"],
  R: ["Turm", "rook", "Burgzinnen", "castle battlements"],
  B: ["Läufer", "bishop", "Schlitz in der Mütze", "slit in the hat"],
  N: ["Springer", "knight", "Pferdekopf", "horse head"],
  P: ["Bauer", "pawn", "kleiner runder Kopf", "small round head"],
};
export const position = (s: string) =>
  "abcdefgh".indexOf(s[0]) + 8 * (8 - Number(s[1]));
export const nameAt = (i: number) =>
  "abcdefgh"[i % 8] + (8 - Math.floor(i / 8));
export function diagram(entries: Record<string, string>) {
  const cells = Array<string>(64).fill(".");
  for (const [s, v] of Object.entries(entries)) cells[position(s)] = v;
  return scene(
    cells
      .join("")
      .match(/.{8}/g)!
      .join("/")
      .replace(/\.+/g, (v) => String(v.length)) + " w - - 0 1",
  );
}
const directions = [
  ["rechts", "right", 1],
  ["links", "left", -1],
  ["oben", "up", -8],
  ["unten", "down", 8],
] as const;
function add(
  m: Mission,
  stage: (typeof stages)[number],
  variation: string,
  b: Board,
  rule: NonNullable<Card["learning"]>["rule"],
  cue: string,
  target: string,
  q: Card["question"],
  hints: Card["hints"],
  why: Card["answer"],
) {
  const id = m.id + "." + variation;
  const activity =
    stage === "P1" ? "example" : stage === "P5" ? "checkpoint" : "practice";
  const c: Card = {
    ...create("diagram"),
    id,
    module: m.module,
    objective: m.id,
    stage,
    difficulty: stage === "P1" || stage === "P2" ? 1 : 2,
    prerequisites: m.requires.join(","),
    question: q,
    hints,
    answer: loc(target, target),
    explanation: why,
    front: [b],
    back: [
      {
        ...b,
        marks: [
          ...b.marks,
          { from: target, shape: "square", role: "solution", stage: 4 },
        ],
      },
    ],
    learning: {
      family: m.id,
      variation,
      revision: 1,
      activity,
      accepted: [target],
      response: "one",
      rule,
      cue,
      provenance: "ChessClue original · synthetic",
    },
  };
  academy.cards.push(c);
  m.items.push(id);
}
function mission(
  id: string,
  group: number,
  title: Mission["title"],
  intro: Mission["intro"],
  skills: string[] = [],
) {
  const previous = missions.at(-1);
  const m: Mission = {
    id: "M01." + id,
    module: "M01",
    group,
    requires: previous ? [previous.id] : [],
    title,
    intro,
    skills,
    items: [],
  };
  missions.push(m);
  return m;
}
const first = mission(
  "directions",
  0,
  loc("Wo geht’s lang?", "Which way?"),
  loc(
    "8 mal 8 Felder. Rechts unten ist ein helles Feld. Starte beim Kreis und zähle nur die Schritte danach.",
    "8 by 8 squares. The bottom right is light. Start at the ring and count only the steps after it.",
  ),
);
const steps = [
  "c41",
  "e52",
  "d63",
  "b24",
  "d31",
  "g62",
  "e63",
  "c44",
  "h32",
  "f51",
  "d34",
  "b51",
  "g42",
  "c33",
  "f64",
  "e31",
];
steps.forEach((v, i) => {
  const start = v.slice(0, 2),
    dir = +v[2] - 1,
    [de, en, offset] = directions[dir],
    n = i >= 5 && i % 3 !== 0 ? 2 : 1;
  const b = scene();
  b.coordinates = false;
  b.marks = [{ from: start, shape: "circle", role: "focus", stage: 0 }];
  const target = nameAt(position(start) + offset * n);
  const line =
    dir < 2
      ? loc(
          "Bleib in derselben waagerechten Reihe.",
          "Stay on the same horizontal rank.",
        )
      : loc(
          "Bleib auf derselben senkrechten Linie.",
          "Stay on the same vertical file.",
        );
  add(
    first,
    i === 0 ? "P1" : i < 3 ? "P2" : i < 5 ? "P3" : i === 5 ? "P4" : "P5",
    v,
    b,
    "direction",
    offset + " " + n,
    target,
    loc(
      "Vom Kreis " +
        n +
        " " +
        (n === 1 ? "Feld" : "Felder") +
        " nach " +
        de +
        ".",
      "From the ring, go " +
        en +
        " " +
        n +
        (n === 1 ? " square." : " squares."),
    ),
    [
      line,
      n === 1
        ? loc(
            "Das Nachbarfeld hat die andere Farbe.",
            "The next square changes colour.",
          )
        : loc(
            "Nach zwei Schritten ist die Farbe wieder gleich.",
            "After two steps the colour matches again.",
          ),
    ],
    loc(
      line.de + " Zähle ab dem Nachbarfeld nach " + de + " bis " + n + ".",
      line.en +
        " From the ring, move " +
        en +
        " " +
        n +
        (n === 1 ? " square." : " squares."),
    ),
  );
  academy.cards.at(-1)!.back[0].marks.push({
    from: start,
    to: target,
    shape: "arrow",
    role: "solution",
    stage: 4,
  });
});
for (const black of [false, true]) {
  const m = mission(
    black ? "black" : "white",
    0,
    black
      ? loc("Blick von Schwarz", "View from Black")
      : loc("Felder finden", "Find squares"),
    black
      ? loc(
          "Dreh das Brett. Die Namen bleiben gleich. Die a-Linie liegt rechts, die 1. Reihe oben.",
          "Turn the board. Names stay the same. The a-file is on the right, rank 1 at the top.",
        )
      : loc(
          "Senkrechte Linien heißen a bis h. Waagerechte Reihen zählen von 1 bis 8. Erst Buchstabe, dann Zahl.",
          "Vertical files run from a to h. Horizontal ranks go from 1 to 8. Read the letter first, then the number.",
        ),
  );
  const targets = black
    ? "a1 h8 e4 b7 g3 c5 h2 a7 d4 f1 b5 e7 c2 g6 a3 d8"
    : "a1 h1 a8 d5 b6 f2 a4 c7 e1 g6 h3 b2 d8 f5 g3 c4";
  targets.split(" ").forEach((t, i) => {
    const b = i >= 5 ? diagram({ e4: "P", b4: "p", g7: "P" }) : scene();
    b.orientation = black ? "black" : "white";
    const [f, r] = t;
    add(
      m,
      i === 0 ? "P1" : i < 3 ? "P2" : i < 5 ? "P3" : i === 5 ? "P4" : "P5",
      t,
      b,
      "coordinate",
      t,
      t,
      loc("Finde " + t + ".", "Find " + t + "."),
      [
        black
          ? loc(
              "Suche den Buchstaben von rechts.",
              "Look for the letter from the right.",
            )
          : loc(
              "Suche den Buchstaben von links.",
              "Look for the letter from the left.",
            ),
        loc(
          "Folge der Linie " + f + " bis zur passenden Zahl.",
          "Follow file " + f + " to the matching number.",
        ),
      ],
      loc(
        "Auf " +
          t +
          " treffen sich die " +
          f +
          "-Linie und die " +
          r +
          ". Reihe. " +
          (black
            ? "Zähle die Reihen von oben."
            : "Zähle die Reihen von unten."),
        "At " +
          t +
          ", the " +
          f +
          "-file meets rank " +
          r +
          ". " +
          (black
            ? "Count ranks from the top."
            : "Count ranks from the bottom."),
      ),
    );
  });
}
for (const set of ["KQR", "BNP"]) {
  const m = mission(
    set.toLowerCase(),
    1,
    set === "KQR"
      ? loc("König, Dame und Turm", "King, queen and rook")
      : loc("Läufer, Springer und Bauer", "Bishop, knight and pawn"),
    loc(
      "Achte auf die Form oben. Helle und dunkle Figuren haben dieselben Merkmale.",
      "Look at the shape on top. Light and dark pieces share the same features.",
    ),
    [...set],
  );
  const places = (
    set === "KQR"
      ? "d4 f6 c3 b5 g4 d7 a3 f2 c6 h4 e3 a7 b2 f5 d1 c5 h8 g2 b7"
      : "a4 b6 h5 e2 f3 g5 c2 a6 d4 b3 c7 g4 h2 d6 a5 f7 b4 g3 e4"
  ).split(" ");
  places.forEach((t, i) => {
    const symbol =
        i < 9
          ? set[i % 3]
          : (set === "KQR" ? "KQRKQRKQRK" : "PNBBNPNBPB")[i - 9],
      dark = i % 2 === 1,
      code = dark ? symbol.toLowerCase() : symbol;
    const cells: Record<string, string> = { [t]: code };
    if (i >= 3)
      for (const [j, key] of [...(i >= 8 && set === "BNP" ? "KQRBNP" : set)]
        .filter((k) => k !== symbol)
        .entries()) {
        const square = places[(i + 2 + j * 3) % places.length];
        cells[square] = dark ? key.toLowerCase() : key;
      }
    const b = diagram(cells);
    if (
      (set === "KQR"
        ? [7, 10, 12, 14, 16, 17]
        : [8, 9, 11, 13, 16, 17]
      ).includes(i)
    )
      b.orientation = "black";
    const [de, en, feature, shape] = pieces[symbol];
    add(
      m,
      i < 3 ? "P1" : i < 6 ? "P2" : i < 8 ? "P3" : i === 8 ? "P4" : "P5",
      t,
      b,
      "identify",
      code,
      t,
      loc("Finde die Figur: " + de + ".", "Find the " + en + "."),
      [
        loc(
          "Vergleiche die Formen über dem Sockel.",
          "Compare the shapes above the base.",
        ),
        loc(
          "Achte auf dieses Merkmal: " + feature + ".",
          "Look for this feature: " + shape + ".",
        ),
      ],
      loc(
        de + " auf " + t + " – erkennbar an diesem Merkmal: " + feature + ".",
        "The " + en + " on " + t + " is easy to spot by its " + shape + ".",
      ),
    );
  });
}
export const byId = new Map(academy.cards.map((c) => [c.id, c]));

export function checkpointForms(cards: Card[], size = policy.size) {
  const pool = cards.filter((c) => c.learning?.activity === "checkpoint");
  return Array.from({ length: Math.ceil(pool.length / size) }, (_, i) =>
    pool.slice(i * size, (i + 1) * size),
  );
}
