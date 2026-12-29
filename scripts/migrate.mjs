// Run with Node 24, passphrase on stdin. Only aggregate status goes to stdout.
import { join } from "node:path";
import { mediaSlots, restoreMedia } from "../src/legacyMedia.ts";
import fs from "node:fs";
import { csvRows, migrate } from "../src/exchange.ts";
import { seal, openVault } from "../src/vault.ts";
const [source, dest, logo, mascot, ...folders] = process.argv.slice(2);
if (!source || !dest?.endsWith(".vault"))
  throw Error("Provide input CSV or XLSX and new .vault path");
const rows = source.toLowerCase().endsWith(".xlsx")
  ? (await (await import("read-excel-file/node")).readSheet(source)).map((r) =>
      r.map((v) => String(v ?? "")),
    )
  : csvRows(fs.readFileSync(source, "utf8"));
const project = migrate(rows);
for (const [name, path] of Object.entries({ logo, mascot })) {
  if (!path) continue;
  const bytes = fs.readFileSync(path);
  if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a")
    throw Error("Use original PNG files");
  project.layout[name] = "data:image/png;base64," + bytes.toString("base64");
}
const files = folders.flatMap((folder) =>
  fs
    .readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map(({ name }) => ({ name, path: join(folder, name) })),
);
const attached = await restoreMedia(
  project.cards,
  files,
  async ({ path, name }) => {
    if (fs.statSync(path).size > 3000000) throw Error("Image exceeds 3 MB");
    const bytes = fs.readFileSync(path);
    const png =
      /\.png$/i.test(name) &&
      bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    const jpeg =
      /\.jpe?g$/i.test(name) &&
      bytes.subarray(0, 3).toString("hex") === "ffd8ff";
    if (!png && !jpeg) throw Error("Invalid legacy image");
    return (
      "data:image/" +
      (png ? "png" : "jpeg") +
      ";base64," +
      bytes.toString("base64")
    );
  },
);
const pass = fs.readFileSync(0, "utf8").trimEnd();
const bundle = await seal(project, pass);
const restored = await openVault(bundle, pass);
const sourceById = new Map(
  rows.slice(1).map((row) => [row[rows[0].indexOf("ID")], row]),
);
if (
  restored.cards.some((c) =>
    rows[0].some((h, j) => c.legacy[h] !== sourceById.get(c.id)[j]),
  )
)
  throw Error("Round trip failed");
fs.writeFileSync(dest, bundle, { flag: "wx", mode: 0o600 });
console.log({
  attached,
  missingImages: project.cards.flatMap(mediaSlots).filter((s) => !s.value)
    .length,
  mapped: project.cards.filter((c) => c.mapped).length,
  records: project.cards.length,
  points: project.cards.reduce((s, c) => s + c.difficulty, 0),
  pendingReview: project.cards.length,
});
