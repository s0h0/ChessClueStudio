import { create, scene, type Card } from "../model.ts";
import { positions } from "./positions.ts";
import { facts, laws } from "./facts.ts";

export type Lang = "de" | "en";
export const loc = (de: string, en: string) => ({ de, en });
export const pieces: Record<string, ReturnType<typeof loc>> = {
  K: loc("König", "king"),
  Q: loc("Dame", "queen"),
  R: loc("Turm", "rook"),
  N: loc("Springer", "knight"),
  B: loc("Läufer", "bishop"),
  P: loc("Bauer", "pawn"),
};
export const words: Record<string, ReturnType<typeof loc>> = {
  india: loc("Indien", "India"),
  greece: loc("Griechenland", "Greece"),
  egypt: loc("Ägypten", "Egypt"),
  sixtyfour: loc("64", "64"),
  forty: loc("40", "40"),
  eighty: loc("80", "80"),
  mate: loc("Matt", "Checkmate"),
  check: loc("Schach mit Ausweg", "Check, with a way out"),
  stale: loc("Patt", "Stalemate"),
  free: loc("Keines davon", "None of these"),
  yes: loc("Richtig", "True"),
  no: loc("Falsch", "False"),
};
export function label(s: string, lang: Lang) {
  return s
    .split(" ")
    .map(
      (x) =>
        words[x]?.[lang] ??
        (pieces[x.toUpperCase()]
          ? (x === x.toUpperCase()
              ? loc("Weiß", "White")
              : loc("Schwarz", "Black"))[lang] +
            " · " +
            pieces[x.toUpperCase()][lang]
          : x),
    )
    .join(" → ");
}
const text = (
  de: string,
  en: string,
  h: string,
  hEn: string,
  why: string,
  whyEn: string,
) => ({
  question: loc(de, en),
  hints: [loc(h, hEn)],
  explanation: loc(why, whyEn),
});
function describe(key: string, x: string) {
  const name = pieces[x];
  const prompts: Record<string, () => ReturnType<typeof text>> = {
    locate: () =>
      text(
        "Finde " + x + ".",
        "Find " + x + ".",
        "Erst Buchstabe, dann Zahl.",
        "Letter first, then number.",
        "Hier treffen sich " + x[0] + "-Linie und " + x[1] + ". Reihe.",
        "The " + x[0] + "-file meets rank " + x[1] + " here.",
      ),
    identify: () =>
      text(
        "Finde die Figur – " + name?.de + ".",
        "Find the " + name?.en + ".",
        "Vergleiche die Formen oben.",
        "Compare the tops.",
        "Achte auf den Umriss der markierten Figur.",
        "Notice the outline of the marked piece.",
      ),
    compare: () =>
      text(
        "Welcher Stein zieht? Wähle Start im ersten und Ziel im zweiten Bild.",
        "Which piece moves? Pick the start on board one and destination on board two.",
        "Suche ein neu besetztes Feld.",
        "Look for a newly occupied square.",
        "Der Stein fehlt jetzt am Start und steht auf dem Zielfeld.",
        "The piece left its starting square and now occupies the destination.",
      ),
    memory: () =>
      text(
        "Schach-Memory · Merke dir Farbe, Figur und Feld. Wer fehlt danach?",
        "Chess memory · Remember colour, piece and square. Who disappears?",
        "Merke dir eine Reihe nach der anderen.",
        "Study one rank at a time.",
        "Der Kreis zeigt den ursprünglichen Platz.",
        "The ring shows the original location.",
      ),
    detect: () =>
      text(
        "Schachdetektiv · Markiere die beiden Figuren, die zu nah beieinander stehen.",
        "Chess detective · Mark the two pieces that are too close.",
        "Welche Felder kontrolliert ein König?",
        "Which squares does a king control?",
        "Benachbarte Könige greifen sich an. Ein Feld Abstand dazwischen genügt.",
        "Adjacent kings attack each other. Leave a square between them.",
      ),
    reach: () =>
      text(
        "Markiere alle Ziele der weißen Figur auf " + x + " in einem Zug.",
        "Mark every destination in one move for the white piece on " + x + ".",
        "Auch Schlagen zählt.",
        "Include captures.",
        "Eigene Steine sperren das Ziel. Nur der Springer überspringt Hindernisse.",
        "Friendly pieces block destinations. Only knights jump over obstacles.",
      ),
    count: () =>
      text(
        "Wie viele Ziele erreicht die weiße Figur auf " + x + " in einem Zug?",
        "How many destinations can the white piece on " +
          x +
          " reach in one move?",
        "Zähle auch Schlagzüge.",
        "Include captures.",
        "Das Startfeld und eigene Figuren zählen nicht mit.",
        "Exclude the starting square and friendly pieces.",
      ),
    move: () =>
      text(
        "Weiß schlägt ohne den König zu ziehen. Wähle Start und Ziel.",
        "Capture as White without moving the king. Pick start and destination.",
        "Suche einen erreichbaren schwarzen Stein.",
        "Look for a reachable black piece.",
        "Ein Schlagzug endet auf dem Feld des gegnerischen Steins.",
        "A capture lands on the opponent’s square.",
      ),
    block: () =>
      text(
        "Was versperrt der Figur auf " + x + " den Weg zur schwarzen Dame?",
        "What blocks the path from " + x + " to the black queen?",
        "Folge der geraden oder schrägen Verbindung.",
        "Trace the straight or diagonal line.",
        "Der erste Stein unterbricht den Weg.",
        "The first piece breaks the line.",
      ),
    status: () =>
      text(
        "Weiß ist am Zug. Was trifft zu?",
        "White to move. What is the situation?",
        "Prüfe Schachgebot und legale Züge getrennt.",
        "Check for attacks on the king and for legal moves separately.",
        "Ohne legalen Zug gilt bei Schach Matt und ohne Schach Patt.",
        "With no moves, check means mate and no check means stalemate.",
      ),
    danger: () =>
      text(
        "Gefahrenzone · Welche Nachbarfelder darf der weiße König nicht betreten?",
        "Danger zone · Which adjacent squares are unsafe for the white king?",
        "Denke den König vom Startfeld weg.",
        "Remove the king from its starting square in your mind.",
        "Der König darf auch nach einem Schlag nicht angegriffen sein.",
        "Even after a capture the king must be safe.",
      ),
    save: () =>
      text(
        "Wohin kann die Figur auf " + x + " ziehen, um das Schach abzuwehren?",
        "Where can the piece on " + x + " move to stop check?",
        "Schlagen oder dazwischenziehen?",
        "Capture or interpose?",
        "Der Angreifer wird geschlagen oder seine Linie versperrt.",
        "Capture the attacker or block its line.",
      ),
    attack: () =>
      text(
        "Welche schwarzen Steine greift die Figur auf " + x + " an?",
        "Which black pieces does the piece on " + x + " attack?",
        "Prüfe jede Zugrichtung.",
        "Check each direction.",
        "Nur erreichbare gegnerische Steine sind hier Ziele.",
        "Only reachable enemy pieces are targets here.",
      ),
    defend: () =>
      text(
        "Welcher weiße Stein deckt den Bauern?",
        "Which white piece defends the pawn?",
        "Wer könnte auf seinem Feld zurückschlagen?",
        "Who could recapture on its square?",
        "Der Verteidiger kontrolliert das Bauernfeld.",
        "The defender controls the pawn’s square.",
      ),
    arrow: () =>
      text(
        "Zeichne den Angriff von Weiß. Wähle Start und Ziel.",
        "Draw White’s attack. Pick start and destination.",
        "Welchen schwarzen Stein erreicht Weiß?",
        "Which black piece can White reach?",
        "Der Pfeil führt vom Angreifer zum Ziel.",
        "The arrow points from attacker to target.",
      ),
    team: () =>
      text(
        "Gemeinsame Mission · Wähle den Schachgeber, dann Start und Ziel der Abwehr ohne Königszug.",
        "Joint mission · Pick the checking piece, then start and destination of a defence without moving the king.",
        "Prüfe den Weg zum König.",
        "Trace the line to the king.",
        "Nach der Abwehr steht der König wieder sicher.",
        "After the defence the king is safe again.",
      ),
    place: () =>
      text(
        "Setze einen weißen Springer auf ein freies Feld, von dem er Dame und Turm angreift.",
        "Place a white knight on an empty square attacking both queen and rook.",
        "Suche gemeinsame Springerziele beider Steine.",
        "Look for shared knight destinations of both pieces.",
        "Die Springergabel greift zwei Ziele an.",
        "A knight fork attacks two targets.",
      ),
    fork: () =>
      text(
        "Wohin springt der weiße Springer, um Dame und Turm gleichzeitig anzugreifen?",
        "Where can the white knight jump to attack both queen and rook?",
        "Prüfe drei Springerverbindungen.",
        "Check three knight connections.",
        "Vom Gabelfeld erreicht der Springer beide Figuren.",
        "The knight attacks both pieces from the fork square.",
      ),
    pin: () =>
      text(
        "Welche weiße Figur ist an ihren König gefesselt?",
        "Which white piece is pinned to its king?",
        "Verfolge die Linie des schwarzen Turms oder der Dame.",
        "Trace the line of the black rook or queen.",
        "Wegziehen aus der Linie würde den König bloßstellen.",
        "Leaving the line would expose the king.",
      ),
    two: () =>
      text(
        "Weiß setzt in zwei Zügen matt. Wähle jeweils Start und Ziel.",
        "White mates in two. Pick start and destination for each move.",
        "Nimm dem König Fluchtfelder.",
        "Take away escape squares.",
        "Nach jeder Verteidigung gibt es ein Matt in einem Zug.",
        "Every defence allows mate on the next move.",
      ),
    develop: () =>
      text(
        "Entwickle einen Springer von b1 oder g1 ohne Schlag, sodass er eines der vier Zentrumsfelder angreift.",
        "Develop a knight from b1 or g1 without capturing so that it attacks a central square.",
        "Das Zentrum besteht aus d4, e4, d5 und e5.",
        "The centre consists of d4, e4, d5 and e5.",
        "Eine entwickelte Figur kann das Zentrum aus der Ferne kontrollieren.",
        "A developed piece can influence the centre from a distance.",
      ),
    mate: () =>
      text(
        "Weiß setzt in einem Zug matt. Wähle Start und Ziel.",
        "White mates in one. Pick start and destination.",
        "Decke alle Fluchtfelder ab.",
        "Cover every escape square.",
        "Der König steht im Schach und hat keine legale Rettung.",
        "The king is in check with no legal escape.",
      ),
    promote: () =>
      text(
        "Verwandle einen weißen Bauern in eine Dame. Wähle Start und Ziel.",
        "Promote a white pawn to a queen. Pick start and destination.",
        "Erreiche die letzte Reihe.",
        "Reach the last rank.",
        "Auf der achten Reihe verwandelt sich der weiße Bauer sofort.",
        "A white pawn promotes immediately on the eighth rank.",
      ),
    unicorn: () =>
      text(
        "Rette das Einhorn 🦄 auf " +
          x +
          ". Tippe die Landefelder des kürzesten Springerwegs an.",
        "Rescue the unicorn 🦄 on " +
          x +
          ". Tap the landing squares of a shortest knight route.",
        "Plane vom Ziel rückwärts.",
        "Plan backwards from the goal.",
        "Jeder kürzeste Weg zählt. Auf Bauern darfst du hier nicht landen.",
        "Every shortest route counts. You cannot land on friendly pawns.",
      ),
    safe: () =>
      text(
        "Rette die weiße Dame. Welches erreichbare Feld ist danach nicht angegriffen?",
        "Save the white queen. Which reachable square is unattacked after the move?",
        "Prüfe nach dem Zug auch neu geöffnete Linien.",
        "Check newly opened lines after the move.",
        "Auf einem sicheren Feld greift kein schwarzer Stein die Dame an.",
        "No black piece attacks the queen on a safe square.",
      ),
  };
  return prompts[key]?.();
}
export const sets = ["reach", "attack", "detect", "danger"];
export const single = [
  "locate",
  "identify",
  "save",
  "block",
  "defend",
  "fork",
  "place",
  "pin",
  "safe",
];
export const full = [
  "move",
  "danger",
  "save",
  "status",
  "team",
  "pin",
  "two",
  "develop",
  "mate",
  "promote",
  "safe",
];
export type Exercise = {
  card: Card;
  format: string;
  solutions: string[];
  cue: string;
  family: string;
  revision: number;
  targets: string[];
};
function make(
  module: number,
  format: string,
  fen: string,
  solutions: string[],
  cue = "",
  second = "",
  index = 0,
): Exercise {
  const id = "pool." + format + "." + index;
  const targets = format === "count" ? second.split(" ") : [];
  if (format === "count") second = "";
  const card = create(
    second ? "multi" : format === "fact" ? "knowledge" : "diagram",
  );
  const playable = full.includes(format);
  const difficulty =
    module < 3 ? 1 : module <= 4 ? 2 : format === "two" ? 5 : 3;
  const x = format === "locate" ? solutions[0] : cue;
  const b = scene(fen);
  if (playable) b.kind = "playable";
  b.rule = format;
  if (module === 1 && index % 2) b.orientation = "black";
  if (format === "unicorn")
    b.marks.push({ from: cue, shape: "circle", stage: 0, role: "focus" });
  const mod = module ? "M0" + module : "Knowledge";
  Object.assign(card, {
    id,
    module: mod,
    objective: mod + "." + format,
    difficulty,
    stage: module ? "P4" : "",
    front: fen ? [b, ...(second ? [{ ...b, fen: second }] : [])] : [],
    answer: loc(label(solutions[0], "de"), label(solutions[0], "en")),
    ...describe(format, x),
  });
  return { card, targets, format, solutions, cue, family: id, revision: 1 };
}

export const pool = positions.map(([m, f, id, b, s, c, a]) =>
  make(m, f, b, s, c, a, id),
);
for (const [id, ref, right, de, en, why, whyEn] of facts) {
  const a = right === "1" ? "yes" : right === "0" ? "no" : right;
  const choices =
    a === "india"
      ? ["greece", "egypt", "india"]
      : a === "sixtyfour"
        ? ["forty", "sixtyfour", "eighty"]
        : a === "d1"
          ? ["d1", "e1", "d8"]
          : ["yes", "no"];
  const e = make(0, "fact", "", [a], "", "", Number(id));
  Object.assign(e.card, {
    ...text(
      de,
      en,
      "Überlege dir ein Beispiel zur Regel.",
      "Think of an example of the rule.",
      why,
      whyEn,
    ),
    source:
      ref === "Britannica"
        ? "https://www.britannica.com/topic/chess/History"
        : laws,
    options: choices.map((id) => ({
      id,
      text: words[id] ?? loc(id, id),
      correct: id === a,
    })),
  });
  if (ref !== "Britannica")
    e.card.explanation = loc(why + " · FIDE " + ref, whyEn + " · FIDE " + ref);
  pool.push(e);
}
