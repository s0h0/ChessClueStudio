import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { academy, missions, policy } from "../src/learning/catalogue.ts";
import { publicSamples, quiz } from "../src/quality/content.ts";
import { audit, hash } from "../src/quality/audit.ts";
import { checkPool } from "./check-pool.mjs";
import { pool } from "../src/pool/catalogue.ts";
import { adventures, validatePaths } from "../src/learning/adventures.ts";
const missing = validatePaths();
if (missing.length) throw Error("Invalid adventure(s): " + missing);
const scopeRevision = hash(adventures.map((p) => p.revision));
const poolCoverage = checkPool();
const reports = [
  audit(academy, "academy", missions),
  audit(quiz, "quiz"),
  audit(publicSamples, "samples"),
].map(({ cache, fingerprints, ...r }) => ({
  ...r,
  changed: [],
  fingerprints: Object.fromEntries(fingerprints),
}));
const baseline = JSON.parse(readFileSync("docs/quality-baseline.json", "utf8"));
const files = [
  "src/learning/Adventure.tsx",
  "src/learning/adventures.ts",
  "src/pool/engine.ts",
  "src/pool/Player.tsx",
  "src/pool/CardText.tsx",
  "src/online/game.ts",
  "src/online/Online.tsx",
  "src/local/game.ts",
  "src/local/LocalPlay.tsx",
  "scripts/check-pool.mjs",
  "src/match.ts",
  "src/trial.ts",
  "src/quality/rules.ts",
  "src/learning/mastery.ts",
  "src/learning/resume.ts",
  "src/learning/Welcome.tsx",
  "src/learning/coachXp.ts",
  "src/learning/recall.ts",
  "src/pool/recall.ts",
  "src/solo.ts",
  "src/learning/Overview.tsx",
  "src/quality/audit.ts",
  "src/model.ts",
  "src/bilingual.ts",
  "src/annotations.ts",
  "src/legacyCopy.ts",
  "src/board.tsx",
  "src/reaches.ts",
  "src/Matching.tsx",
  "src/legacy.ts",
  "src/learning/catalogue.ts",
  "src/learning/Academy.tsx",
  "src/arena.tsx",
  "src/product.tsx",
  "src/Practice.tsx",
  "src/CardGame.tsx",
];
const current = {
  scope: hash([missions, policy]),
  ...Object.fromEntries(pool.map((e) => [e.card.id, hash(e)])),
  logic: hash(files.map((f) => readFileSync(f, "utf8"))),
  ...Object.assign({}, ...reports.map((r) => r.fingerprints)),
};
const changed = [
  ...new Set([...Object.keys(current), ...Object.keys(baseline)]),
].filter((k) => current[k] !== baseline[k]);
const regressions = changed.map((id) => ({
  id: "baseline/" + id,
  scope: "public",
  entity: id,
  severity: "blocker",
  status: "new",
  rule: "baseline",
  revision: current[id] ?? "deleted",
  evidence: "Changed or missing from technical snapshot",
  recommendation: "Review diff and update snapshot only after review.",
}));
import { reportedApproval, revision } from "./verify-learning.mjs";
const trainer = reportedApproval(process.env.TRAINER_REVIEW, current);
const ready = reports.every((r) => r.ready) && !changed.length;
const data = {
  poolCoverage,
  adventures: adventures.map((p) => ({
    number: p.number,
    objectives: [...new Set(p.tasks.map((e) => e.card.objective))],
    revision: p.revision,
  })),
  scopeRevision,
  ready,
  semanticApproval: trainer ? "approved" : "pending",
  reviewRevision: revision(current),
  current,
  changed,
  regressions,
  reports,
};
mkdirSync("reports", { recursive: true });
writeFileSync("reports/didactics.json", JSON.stringify(data, null, 2));
const lines = [
  "# Public deterministic audit",
  ready ? "PASS" : "BLOCKED",
  "Trainer review " +
    (trainer ? "approved" : "pending") +
    " for " +
    revision(current) +
    ". Academy scope covers the first five M01 objectives. Adventures 3–9 use the checked public pool. Independent review pending. Quiz and Studio samples are demonstrations.",
  "Public practice pool · " + JSON.stringify(poolCoverage),
  ...regressions.map((f) => f.id + " " + f.evidence),
  ...reports.flatMap((r) => [
    "## " + r.scope + " · " + r.policy,
    "Objective | P1–5 | D1–5 | Types | Checkpoints",
    "---|---|---|---|---",
    ...r.coverage.map((c) =>
      [
        c.module + " " + c.objective,
        c.stages.join(" "),
        c.difficulty.join(" "),
        c.types.join(", "),
        c.checkpoints,
      ].join(" | "),
    ),
    ...r.findings.map((f) =>
      [f.id, f.severity, f.evidence, f.recommendation].join(" · "),
    ),
  ]),
];
writeFileSync("reports/didactics.md", lines.join("\n"));
console.log(lines.join("\n"));
if (!ready) process.exitCode = 1;
