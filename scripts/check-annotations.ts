import { readFileSync } from "node:fs";

import {
  categoryCounts,
  inventory,
  compareAnnotations,
  editorialWarnings,
} from "../src/annotationAudit.ts";
import { parse } from "../src/model.ts";
import { academy } from "../src/learning/catalogue.ts";
import { diagrams, mateProject } from "../src/learning/decks.ts";
import { pool } from "../src/pool/catalogue.ts";
import { quiz, publicSamples } from "../src/quality/content.ts";
import { readVault } from "../src/vault.ts";

import { normalizeLegacy } from "../src/legacyCopy.ts";
import type { Card } from "../src/model.ts";
function scan(
  name: string,
  source: Card[],
  cards: Card[],
  languages = ["de", "en"],
) {
  const { geometry, ...counts } = inventory(cards);
  const diff = compareAnnotations(source, cards);
  const warnings = cards.flatMap((c) => editorialWarnings(c, languages));
  for (const c of cards)
    if (
      [
        c.question,
        c.answer,
        c.explanation,
        ...c.hints,
        ...c.options.map((o) => o.text),
      ].some((field) => Object.values(field).some((t) => t.includes("##")))
    )
      diff.issues.push({ id: c.id, problem: "Unresolved marker" });
  const local = name === "vault" || name === "roundtrip";
  console.log(
    JSON.stringify(
      local
        ? {
            name,
            cards: counts.cards,
            marks: counts.marks,
            opacity: counts.opacity,
            unknown: counts.unknown.length,
            lost: diff.lost,
            issues: categoryCounts(diff.issues),
            warnings: categoryCounts(warnings),
          }
        : { name, ...counts, ...diff, warnings },
    ),
  );
  if (diff.issues.length || counts.unknown.length) process.exitCode = 1;
}
for (const [name, p] of Object.entries({
  academy,
  diagrams: diagrams(),
  mate: mateProject(),
  quiz,
  publicSamples,
})) {
  scan(name, p.cards, parse(structuredClone(p)).cards, p.languages);
}
const cards = pool.map((e) => e.card);
scan("pool", cards, structuredClone(cards).map(normalizeLegacy));
if (process.argv[2]) {
  if (process.env.CI) throw Error("Local vault checks only");
  let original: Card[] | undefined;
  const p = await readVault(
    readFileSync(process.argv[2], "utf8"),
    readFileSync(0, "utf8").trim(),
    (cards) => {
      original = cards;
    },
  );
  if (!original) throw Error("Expected a project vault with source cards");
  scan("vault", original, p.cards, p.languages);
  scan(
    "roundtrip",
    p.cards,
    parse(JSON.parse(JSON.stringify(p))).cards,
    p.languages,
  );
}
