// Run with Node 24, passphrase on stdin. Only aggregate status goes to stdout.
import fs from "node:fs";
import { csvRows, migrate } from "../src/exchange.ts";
import { seal, openVault } from "../src/vault.ts";
const [source, dest] = process.argv.slice(2);
if (!source || !dest?.endsWith(".vault"))
  throw Error("Provide input CSV and new .vault path");
const rows = csvRows(fs.readFileSync(source, "utf8"));
const project = migrate(rows);
const pass = fs.readFileSync(0, "utf8").trimEnd();
const bundle = await seal(project, pass);
const restored = await openVault(bundle, pass);
if (
  restored.cards.some((c, i) =>
    rows[0].some((h, j) => c.legacy[h] !== rows[i + 1][j]),
  )
)
  throw Error("Round trip failed");
fs.writeFileSync(dest, bundle, { flag: "wx", mode: 0o600 });
console.log({
  records: project.cards.length,
  points: project.cards.reduce((s, c) => s + c.difficulty, 0),
  pendingReview: project.cards.length,
});
