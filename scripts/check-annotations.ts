import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { inventory } from "../src/annotationAudit.ts";
import { parse } from "../src/model.ts";
import { academy } from "../src/learning/catalogue.ts";
import { diagrams, mateProject } from "../src/learning/decks.ts";
import { pool } from "../src/pool/catalogue.ts";
import { quiz, publicSamples } from "../src/quality/content.ts";
import { openVault } from "../src/vault.ts";

const groups = [
  academy.cards,
  diagrams().cards,
  mateProject().cards,
  pool.map((e) => e.card),
  quiz.cards,
  publicSamples.cards,
];
if (process.argv[2]) {
  if (process.env.CI) throw Error("Local vault checks only");
  const p = await openVault(
    readFileSync(process.argv[2], "utf8"),
    readFileSync(0, "utf8").trim(),
  );
  const initial = inventory(p.cards);
  const saved = inventory(parse(JSON.parse(JSON.stringify(p))).cards);
  if (
    JSON.stringify(saved.geometry) !== JSON.stringify(initial.geometry) ||
    saved.opacity !== initial.opacity
  )
    throw Error("Annotation round-trip mismatch");
  if (
    p.cards.some((c) =>
      [c.question, c.answer, ...c.hints].some((field) =>
        Object.values(field).some((t) => t.includes("##")),
      ),
    )
  )
    throw Error("Unresolved legacy text marker");
  groups.push(p.cards);
}
for (const cards of groups) {
  const { geometry, ...counts } = inventory(cards);
  console.log(JSON.stringify(counts));
  assert.equal(counts.unknown.length, 0);
}
