import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
// A reused subset font can leave a newly inserted paragraph unreadable.
const concept = execFileSync("pdftotext", ["public/Mini-Decks.pdf", "-"], {
  encoding: "utf8",
}).split("\f");
assert.match(concept[0], /Jedes Deck ist einzeln spielbar/);
assert.doesNotMatch(concept.slice(0, 6).join(" "), /Vorkenntnisse/);
assert.match(concept[0], /Erklärt neue Schachwörter vor der ersten Aufgabe/);
assert.match(concept[0], /Nur das Lösungswort ist fett und grün/);
assert.match(concept[7], /Blau gestrichelter Rahmen/);
assert.match(concept[7], /Gelber Rahmen/);
assert.match(concept[8], /Mein Traumschachbrett/);
assert.match(concept[0], /genau 1 Punkt/);
assert.match(concept[0], /Regelkarte/);
assert.match(concept[0], /Fantasiekarte liegt in der Mitte/);
for (const page of concept.slice(1, 6))
  assert.equal(page.match(/1 Fantasiekarte/g)?.length, 2);
const rules = execFileSync(
  "pdftotext",
  ["public/ChessClue-Regelkarte-A6.pdf", "-"],
  { encoding: "utf8" },
);
assert.ok(rules.includes("Ein Deck reicht für alle."));
assert.ok(rules.includes("Ist das Deck leer, zählen nur volle Runden."));
assert.ok(rules.includes("Spielt die Karten der Reihe nach."));
assert.ok(rules.includes("Mischt erst zum Wiederholen."));
const pairs = execFileSync(
  "pdftotext",
  ["public/Regel-und-Fantasiekarten.pdf", "-"],
  { encoding: "utf8" },
).split("\f");
for (let i = 0; i < 20; i += 2) {
  for (const step of [
    "Spielregeln",
    "Wählt euer Deck",
    "Ein Deck reicht für alle.",
    "Bereitet die Runde vor",
    "Spielt die Karten der Reihe nach.",
    "Mischt erst zum Wiederholen.",
    "Jetzt bist du dran!",
    "Dreht die Karte um",
    "Sammelt Punkte",
    "Wer gewinnt?",
    "Fantasiekarte",
  ])
    assert.ok(pairs[i].includes(step), step);
  for (const heading of [
    "Spielmodi",
    "Wettkampf",
    "Teamspiel",
    "Gemeinsam",
    "Solo",
    "Lernmodus",
    "Abschlusstest",
    "Eine Idee von vielen",
  ])
    assert.ok(pairs[i + 1].includes(heading), heading);
}
assert.match(concept[8], /einmal 1 Punkt/);
assert.match(concept[2], /80 Aufgaben .*83 Karten im Studio/);
assert.match(concept[2], /Nach Aufgabe 40 kommt die Fantasiekarte/);
assert.match(concept[9], /Zwölf Aufgabenformen für alle Decks/);
assert.match(concept[9], /Immer gerade, niemals schräg/);
const story = execFileSync(
  "pdftotext",
  ["public/ChessClue-Geschichtenkarte-A6.pdf", "-"],
  { encoding: "utf8" },
).split("\f");
assert.match(story[0], /Wo ist die Krone\?[\s\S]*Turm[\s\S]*Läufer[\s\S]*Dame/);
assert.match(story[1], /König[\s\S]*Springer[\s\S]*Bauer[\s\S]*Fest beginnen/);
assert.match(concept[0], /Hinter der Regelkarte liegt/);
