// Private workstation only. Read Git blobs without checking out or running source code.
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  rmSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  realpathSync,
  existsSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join, resolve, dirname, sep } from "node:path";
import { validate } from "./prototype-vault.mjs";
import { openVault } from "../src/vault.ts";
import { mediaSlots } from "../src/legacyMedia.ts";
import { csvRows } from "../src/exchange.ts";

const [repo, branch, destination] = process.argv.slice(2);
if (
  process.env.CI ||
  process.stdin.isTTY ||
  !/^[\w.-]+\/[\w.-]+$/.test(repo || "") ||
  !/^[\w][\w./-]*$/.test(branch || "") ||
  !destination?.endsWith(".vault")
)
  throw Error(
    "Run locally with owner/repository, branch, and new private .vault output. Supply passphrase on stdin.",
  );
const dest = resolve(destination);
const root = realpathSync(fileURLToPath(new URL("../", import.meta.url)));
if (
  (realpathSync(tmpdir()) + sep).startsWith(root + sep) ||
  (realpathSync(dirname(dest)) + sep).startsWith(root + sep) ||
  existsSync(dest)
)
  throw Error("Choose a new private destination outside the repository");
const key = readFileSync(0, "utf8").trimEnd();
if (key.trim().length < 14) throw Error("Supply a strong local passphrase");
process.umask(0o077);
const tmp = mkdtempSync(join(tmpdir(), "studio-refresh-"));
let phase = "download";
try {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: tmp,
      maxBuffer: 16000000,
      stdio: ["ignore", "pipe", "pipe"],
    });
  git(
    "clone",
    "--quiet",
    "--depth=1",
    "--single-branch",
    "--branch",
    branch,
    "--no-checkout",
    "https://github.com/" + repo + ".git",
    "source",
  );
  const source = (...args) => git("-C", "source", ...args);
  if (
    source("symbolic-ref", "HEAD").toString().trim() !==
    "refs/heads/" + branch
  )
    throw Error();
  const commit = source("rev-parse", "HEAD").toString().trim();
  phase = "extract";
  const base = "ChessQuizCardGenerator/";
  const assets = base + "ClientApp/src/assets/";
  const csv = join(tmp, "input.csv");
  writeFileSync(csv, source("show", "HEAD:" + base + "ChessClueData.csv"));
  const files = new Map();
  // Prefer the generator's images subdirectory when the root has a namesake.
  for (const folder of [assets + "images/", assets]) {
    const seen = new Set();
    for (const entry of source("ls-tree", "-z", "HEAD:" + folder.slice(0, -1))
      .toString()
      .split("\0")) {
      const match =
        /^100(?:644|755) blob ([a-f0-9]+)\t([^/\\\t\n]+\.(?:png|jpe?g))$/i.exec(
          entry,
        );
      if (!match) continue;
      const [, id, name] = match,
        k = name.toLowerCase();
      if (seen.has(k)) throw Error();
      seen.add(k);
      if (!files.has(k)) files.set(k, { name, id });
    }
  }
  const media = join(tmp, "images");
  mkdirSync(media);
  for (const { name, id } of files.values())
    writeFileSync(join(media, name), source("cat-file", "blob", id));
  phase = "migration";
  const staged = join(tmp, "snapshot.vault");
  execFileSync(
    process.execPath,
    [
      join(root, "scripts/migrate.mjs"),
      csv,
      staged,
      join(media, "logo_bg_horse.png"),
      join(media, "unicorn_violet.png"),
      media,
    ],
    { input: key, stdio: ["pipe", "pipe", "pipe"] },
  );
  phase = "verification";
  const bytes = readFileSync(staged);
  validate(bytes);
  const p = await openVault(bytes.toString(), key);
  const [header, ...data] = csvRows(readFileSync(csv, "utf8"));
  const slots = p.cards.flatMap(mediaSlots);
  if (
    !data.length ||
    p.cards.length !== data.length ||
    slots.some((s) => !s.value) ||
    p.cards.some(
      (c) => c.approved || c.editions[0].points !== Number(c.legacy.Difficulty),
    )
  )
    throw Error();
  phase = "private export";
  writeFileSync(dest, bytes, { flag: "wx", mode: 0o600 });
  console.log({
    commit,
    records: p.cards.length,
    fields: header.length * data.length,
    images: slots.length,
    unmapped: p.cards.filter((c) => !c.mapped).length,
  });
} catch {
  throw Error(
    "Private prototype refresh failed during " +
      phase +
      ". No source data logged.",
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
