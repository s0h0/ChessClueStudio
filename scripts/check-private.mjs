// Run locally with a vault path and a separate passphrase file. Never log text or keys.
import { readFile } from "node:fs/promises";
import { openVault } from "../src/vault.ts";
import { issues } from "../src/model.ts";

const [vault, key] = process.argv.slice(2);
if (!vault || !key)
  throw Error("Expected a vault path and a local passphrase file path");
const project = await openVault(
  await readFile(vault, "utf8"),
  (await readFile(key, "utf8")).replace(/\r?\n$/, ""),
);
let order = -1,
  errors = 0;
for (const [i, c] of project.cards.entries()) {
  const problems = issues(c, project);
  if (c.legacy?.Order) {
    const n = Number(c.legacy.Order);
    if (!Number.isInteger(n) || n < order || c.editions[0]?.order !== n)
      problems.push("Check MASTER order");
    order = n;
  }
  if (problems.length) {
    errors++;
    console.error("Card " + (i + 1), problems.length, "validation issues");
  }
}
console.log(project.cards.length, "cards checked,", errors, "with findings");
if (errors) process.exitCode = 1;
const { audit } = await import("../src/quality/audit.ts");
const report = audit(project);
console.log(
  "Local didactic checks",
  report.coverage.length,
  "objectives",
  report.findings.length,
  "findings",
  report.ready ? "technical pass" : "blocked",
);
if (!report.ready) process.exitCode = 1;
