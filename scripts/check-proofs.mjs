import { execFileSync } from "node:child_process";
import { globSync } from "node:fs";
import assert from "node:assert/strict";
// A reused subset font can leave a newly inserted paragraph unreadable.
const concept = execFileSync("pdftotext", ["public/Mini-Decks.pdf", "-"], {
  encoding: "utf8",
}).split("\f");
assert.match(concept[0], /Nur das Lösungswort ist fett und grün/);
assert.match(concept[7], /Blau gestrichelter Rahmen/);
assert.match(concept[7], /Gelber Rahmen/);
assert.match(concept[8], /Mein Traumschachbrett/);
assert.match(concept[0], /genau 1 Punkt/);
assert.match(concept[0], /Regelkarte/);
assert.match(concept[0], /Fantasiekarte liegt in der Mitte/);
for (const page of concept.slice(1, 6))
  assert.equal(page.match(/1 Fantasiekarte/g)?.length, 2);
const pairs = execFileSync(
  "pdftotext",
  ["public/Regel-und-Fantasiekarten.pdf", "-"],
  { encoding: "utf8" },
).split("\f");
for (let i = 0; i < 10; i += 2) {
  assert.equal(pairs[i].match(/Spielregeln/g)?.length, 2);
  for (const step of [
    "Deck wählen",
    "Start vorbereiten",
    "Reihum antworten",
    "Lösung ansehen",
    "Punkte sammeln",
    "Gewinnen",
  ])
    assert.equal(pairs[i].split(step).length, 3);
  assert.equal(pairs[i].match(/Fantasiekarte/g)?.length, 2);
  for (const heading of [
    "Spielmodi · Deck",
    "Wettkampf",
    "Teamspiel",
    "Gemeinsam",
    "Solo",
    "Lernmodus",
    "Abschlusstest",
  ])
    assert.equal(pairs[i + 1].split(heading).length, 3);
  assert.equal(pairs[i + 1].match(/Eine Idee von vielen/g)?.length, 2);
}
assert.match(concept[8], /einmal 1 Punkt/);
for (const [file, count, width, height] of [
  ["proof", 10, 69, 94],
  ["duplex", 4, 210, 297],
]) {
  const proofs = globSync("test-results/*/" + file + ".pdf");
  assert(proofs.length, "Run npm run e2e first");
  for (const pdf of proofs) {
    const run = (cmd, ...args) =>
      execFileSync(cmd, [...args, pdf], { encoding: "utf8" });
    const meta = run("pdfinfo");
    assert.equal(Number(meta.match(/Pages:\s+(\d+)/)[1]), count);
    const dims = meta.match(/Page size:\s+([\d.]+) x ([\d.]+)/);
    for (const [i, mm] of [width, height].entries())
      assert(Math.abs((+dims[i + 1] * 25.4) / 72 - mm) < 0.05);
    assert.match(run("pdffonts"), /Studio.*yes/);
    const text = execFileSync("pdftotext", ["-layout", pdf, "-"], {
      encoding: "utf8",
    }).split("\f");
    for (let i = 0; i < count; i += 2) {
      if (file === "proof") {
        const number = String(i / 2 + 1).padStart(3, "0");
        assert(
          text[i].includes(number) && text[i + 1].includes(number),
          "Mismatched lesson number " + number,
        );
      }
      assert.match(text[i], /(?:^|\s)\?(?=\s|$)/);
      assert.doesNotMatch(text[i], /✓/);
      assert.match(text[i + 1], /✓/);
    }
    console.log(pdf, "verified");
  }
}
