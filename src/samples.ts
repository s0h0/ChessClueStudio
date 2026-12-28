import { create, empty, scene, effects, type Card } from "./model.ts";
const l = (en: string, de: string) => ({ en, de });
export function samples() {
  const p = empty();
  p.decks.push(
    { id: "fun", name: "Knowledge & Fun", color: "#b05321", target: "Mixed" },
    { id: "actions", name: "Action cards", color: "#6a46a0", target: "Family" },
  );
  function add(
    kind: Card["kind"],
    objective: string,
    question: Card["question"],
    answer: Card["answer"],
    explanation: Card["answer"],
    points: number,
  ) {
    const c = create(kind, kind === "knowledge" ? "fun" : "basics");
    Object.assign(c, {
      objective,
      question,
      answer,
      explanation,
      id: "CC-" + String(p.cards.length + 1).padStart(3, "0"),
    });
    c.editions[0].points = points;
    c.editions[0].level = points;
    c.stage = "P1";
    p.cards.push(c);
    return c;
  }
  const a = add(
    "diagram",
    "coordinates",
    l("Where is the white knight?", "Wo steht der weiße Springer?"),
    l("On d4.", "Auf d4."),
    l(
      "Read the file first, then the rank.",
      "Erst die Linie, dann die Reihe lesen.",
    ),
    1,
  );
  a.front = [scene("8/8/8/8/3N4/8/8/8 w - - 0 1")];
  a.back = structuredClone(a.front);
  a.back[0].marks.push({
    from: "d4",
    role: "solution",
    stage: 4,
    shape: "circle",
  });
  a.visible = 1;
  a.hints = [l("Start with the letter.", "Beginne mit dem Buchstaben.")];
  const b = add(
    "choice",
    "piece-movement",
    l("Which piece jumps over others?", "Welche Figur springt über andere?"),
    l("The knight.", "Der Springer."),
    l(
      "It moves in an L shape and can jump over a blocked path.",
      "Er zieht in L-Form und darf andere Figuren überspringen.",
    ),
    2,
  );
  b.back = [scene("8/8/8/3P4/3NP3/8/8/8 w - - 0 1")];
  b.back[0].marks = [
    { from: "d4", to: "f5", shape: "bent", role: "solution", stage: 4 },
  ];
  b.explanation = l(
    "From d4 to f5 in one jump. The pawns on e4 and d5 cannot block the knight.",
    "Von d4 nach f5 in einem Sprung. Die Bauern auf e4 und d5 halten den Springer nicht auf.",
  );
  b.module = "M02";
  b.options = ["Knight", "Bishop", "Queen", "Rook"].map((v, i) => ({
    text: l(v, ["Springer", "Läufer", "Dame", "Turm"][i]),
    id: String(i),
    correct: !i,
  }));
  const c = add(
    "multi",
    "perspective",
    l(
      "Same square or different squares?",
      "Dasselbe Feld oder zwei verschiedene?",
    ),
    l("The same square.", "Dasselbe Feld."),
    l(
      "Both knights stand on d4. The board was rotated.",
      "Beide Springer stehen auf d4. Das Brett wurde gedreht.",
    ),
    3,
  );
  c.front = [
    structuredClone(a.front[0]),
    { ...a.front[0], orientation: "black" },
  ];
  c.stage = "P3";
  c.difficulty = 2;
  const d = add(
    "image",
    "colors",
    l(
      "What colour is the top left square in this cropped diagram?",
      "Welche Farbe hat das Feld oben links im Bildausschnitt?",
    ),
    l("Dark.", "Dunkel."),
    l(
      "The square colours alternate in both directions.",
      "Die Felder wechseln in beiden Richtungen die Farbe.",
    ),
    1,
  );
  d.picture =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAIAAACxN37FAAADdklEQVR42u3SAQkAIAwAwcUxgGVsbQsDWMAWwraDT/BcjLnSdc9Ol89/CqOBBtpooIEG2meggfYZaKCBNhpooI0GGmigfQYaaJ+BBhpoo4EG2miggQbaZ6CB9hlooIE2GmigjQYaaKB9Bhpon4EGGmijgQbaaKCBBtpnoIH2GWiggTYaaKCNBhpooH0GGmifgQYaaKOBBtpooIEG2meggfYZaKCBNhpooI32GWigfQYaaKCNBhpoo4EGGmifgQbaZ6CBBtpooIE2GmiggfYZaKB9BhpooI0GGmijgQYaaJ+BBtpnoIEG2miggTYaaKCB9hlooH0GGugGoOGAo9JnoIEG2miggQbaZ6CB9hlooIE2GmigjQYaaKB9Bhpon4EGGmijgQbaaKCBBtpnoIH2GWiggTYaaKCNBhpooH0GGmifgQYaaKOBBtpooIEG2meggfYZaKCBNhpooI0GGmigfQYaaJ+BBhpoo4EG2miggQbaZ6CB9hlooIE2GmigjQYaaKB9BhpooI0GGmijgQYaaJ+BBtpnoIEG2miggTYaaKCB9hlooH0GGmigjQYaaKOBBhpon4EG2meggQbaaKCBNhpooIH2GWigfQYa6A6g4YCj0meggQbaaKCBBtpnoIH2GWiggTYaaKCNBhpooH0GGmifgQYaaKOBBtpooIEG2meggfYZaKCBNhpooI0GGmigfQYaaJ+BBhpoo4EG2miggQbaZ6CB9hlooIE2GmigjQYaaKB9Bhpon4EGGmijgQbaaKCBBtpnoIH2GWiggTYaaKCNBhpooH0GGmigjQYaaKOBBhpon4EG2meggQbaaKCBNhpooIH2GWigfQYaaKCNBhpoo4EGGmifgQbaZ6CBBtpooIE2GmiggfYZaKB9BhroDqDhgKPSZ6CBBtpooIEG2meggfYZaKCBNhpooI0GGmigfQYaaJ+BBhpoo4EG2miggQbaZ6CB9hlooIE2GmigjQYaaKB9Bhpon4EGGmijgQbaaKCBBtpnoIH2GWiggTYaaKCNBhpooH0GGmifgQYaaKOBBtpooIEG2meggfYZaKCBNhpooI0GGmigfQYaaKCNBhpoo4EGGmifgQbaZ6CBBtpooIE2GmiggfYZaKB9BhpooI0GGmijgQYaaJ+BBtpnoIEG2miggTYaaKCB9hlooH0GGugGnx9qr1W2iYxzxgAAAABJRU5ErkJggg==";
  const e = add(
    "knowledge",
    "terminology",
    l("What is a file in chess?", "Was ist eine Linie im Schach?"),
    l(
      "Eight squares aligned vertically.",
      "Acht Felder senkrecht übereinander.",
    ),
    l(
      "The eight files are labeled a through h.",
      "Die acht Linien heißen a bis h.",
    ),
    4,
  );
  e.source = "https://handbook.fide.com/chapter/E012023";
  e.stage = "";
  const f = add(
    "diagram",
    "knight-capture",
    l(
      "Can the knight capture the rook?",
      "Kann der Springer den Turm schlagen?",
    ),
    l("Yes, Nxf5.", "Ja, Sxf5."),
    l(
      "Two files right and one rank up.",
      "Zwei Linien nach rechts und eine Reihe nach oben.",
    ),
    5,
  );
  f.front = [{ ...scene("7k/8/8/5r2/3N4/8/8/K7 w - - 0 1"), kind: "playable" }];
  f.hints = [l("Look for an L shape.", "Suche nach einer L-Form.")];
  f.move = "Nxf5";
  f.module = "M02";
  f.stage = "P4";
  f.difficulty = 2;
  f.back = structuredClone(f.front);
  f.back[0].marks.push({
    from: "d4",
    to: "f5",
    shape: "bent",
    role: "solution",
    stage: 4,
  });
  effects.forEach((effect, i) => {
    const card = create("action", "actions");
    card.id = "AC-00" + (i + 1);
    card.question = l(
      effect,
      [
        "Doppelte Punkte",
        "Extrazug",
        "Tipp schenken",
        "Herausforderung",
        "Gemeinsam",
      ][i],
    );
    card.answer = l(
      [
        "Double your next correct answer once.",
        "Draw one more question. Ignore action draws.",
        "Offer another player one extra hint.",
        "If the next player misses, answer for the points.",
        "Solve together. Add points to the shared pool once.",
      ][i],
      [
        "Verdopple die Punkte deiner nächsten richtigen Antwort einmal.",
        "Ziehe eine weitere Frage. Überspringe Aktionen.",
        "Gib jemandem einen zusätzlichen Tipp.",
        "Antworte nach einem Fehler der nächsten Person für die Punkte.",
        "Löst die Aufgabe gemeinsam. Zählt die Punkte nur einmal.",
      ][i],
    );
    Object.assign(card.action!, {
      effect,
      target: ["Self", "Self", "Another player", "Next player", "Team"][i],
      duration: i ? "Once" : "Next success",
      modes: i === 4 ? "Cooperative" : "Family",
    });
    p.cards.push(card);
  });
  return p;
}
