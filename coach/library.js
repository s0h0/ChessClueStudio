import { gameProgress } from "./progress.js";
import { z } from "zod";
import { solve } from "./validate.js";
import { Chess } from "chess.js";
import { paths, modeFor, lesson } from "./lessons.js";
import { configure } from "./policy.js";
import { restore, records, missed } from "./store.js";
import {
  snapshot,
  practiceItem,
  replay,
  profile,
  current,
  validateItem,
} from "./evidence.js";
import { coachXp, coachDb as dbName } from "../src/learning/coachXp.ts";
const uid = () => crypto.randomUUID();
export function newLearner(name) {
  return {
    id: uid(),
    name,
    seq: 0,
    history: [],
    attempts: [],
    items: [],
    reports: [],
    archived: [],
    jobs: [],
    summary: [],
    books: [],
    active: null,
    analysisGame: null,
  };
}
export function migration() {
  const data = newLearner("Mein Profil");
  data.history = records();
  const active = restore();
  if (active) {
    const id = uid();
    data.active = snapshot({
      ...active,
      id,
      started: Date.now(),
      options: configure(active.options),
      events: [],
      aid: active.help
        ? [
            {
              ply: 0,
              fen: active.game.fen(),
              kind: "legacy",
              text: "Frühere Hilfe",
            },
          ]
        : [],
    });
  }
  const retry = missed();
  if (retry?.task)
    data.items.push(
      practiceItem(
        uid(),
        retry.task.fen,
        retry.task.kind,
        Date.now(),
        retry.options.stage,
      ),
    );
  return data;
}
export let data;
let db,
  chain = Promise.resolve();
const memory = new Map();
const blocked = new Set();
function warning() {
  document.querySelector("#notice").textContent =
    "Speichern fehlgeschlagen oder Profil in einem anderen Tab geändert. Änderungen bleiben in diesem Tab. Sichere das Profil vor dem Neuladen.";
}
function toolbar(profile) {
  if (typeof window !== "undefined" && window.parent !== window)
    window.parent.postMessage(
      { type: "chessclue:coach-xp", xp: coachXp(profile.attempts) },
      location.origin,
    );
}
export function persist() {
  const previous = data.seq++;
  const copy = structuredClone(data);
  memory.set(copy.id, copy);
  chain = chain
    .then(
      () =>
        new Promise((resolve, reject) => {
          if (!db) return resolve();
          if (blocked.has(copy.id)) return reject(Error("Schreibkonflikt"));
          const tx = db.transaction("learners", "readwrite");
          const store = tx.objectStore("learners");
          const req = store.get(copy.id);
          req.onsuccess = () => {
            if ((req.result?.seq ?? 0) !== previous) {
              tx.abort();
              return;
            }
            store.put(copy);
          };
          tx.oncomplete = () => {
            resolve();
            if (copy.attempts.length !== req.result?.attempts?.length)
              toolbar(copy);
          };
          tx.onabort = reject;
        }),
    )
    .catch(() => {
      blocked.add(copy.id);
      if (copy.id === data.id) warning();
    });
  return chain;
}
export function learners() {
  return [...memory.values()];
}
export async function activate(next) {
  await chain;
  data = structuredClone(next);
  data.summary = profile(data.reports);
  if (blocked.has(data.id)) warning();
  try {
    localStorage.setItem(dbName + ".current", data.id);
  } catch {
    warning();
  }
  if (!memory.has(data.id)) await persist();
  toolbar(data);
}
export async function initialize() {
  try {
    const rows = await new Promise((resolve, reject) => {
      const open = indexedDB.open(dbName, 1);
      open.onupgradeneeded = () =>
        open.result.createObjectStore("learners", { keyPath: "id" });
      open.onblocked = open.onerror = reject;
      open.onsuccess = () => {
        db = open.result;
        const req = db.transaction("learners").objectStore("learners").getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = reject;
      };
    });
    for (const row of rows) memory.set(row.id, row);
  } catch {
    warning();
  }
  let id;
  try {
    id = localStorage.getItem(dbName + ".current");
  } catch {
    warning();
  }
  await activate(memory.get(id) || learners()[0] || migration());
}
const key = z
  .string()
  .min(1)
  .max(400)
  .refine((s) => !["__proto__", "constructor", "prototype"].includes(s));
const text = z.string().max(4096);
const time = z.int().nonnegative().max(8640000000000000);
const side = z.enum(["w", "b"]);
const move = z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/);
const fen = z
  .string()
  .max(120)
  .refine((s) => {
    try {
      new Chess(s);
      return true;
    } catch {
      return false;
    }
  });
const kind = key.refine((s) => !!modeFor(s));
const stage = z.enum(["0", "1", "2", "3"]);
const options = z
  .object({
    mode: z.enum(Object.keys(paths)),
    topic: key,
    stage,
    level: z.enum(["1", "2", "3"]),
    frequency: z.enum(["0", "1", "3"]),
    pace: z.enum(["800", "100", "2500"]),
    pause: z.enum(["0", "3000", "7000"]),
    length: z.enum(["0", "10", "20"]),
    motion: z.enum(["0", "1"]),
    clock: z.enum(["0", "1"]),
    speech: z.enum(["0", "1", "2"]),
    help: z.enum(["manual", "off"]),
    preset: z.enum(["learn", "practice", "check"]),
    timing: z.enum(["now", "reply", "end"]),
    detail: z.enum(["short", "long"]),
    arrows: z.enum(["0", "1"]),
    threats: z.enum(["0", "1"]),
    suggestions: z.enum(["0", "1"]),
    warning: z.enum(["0", "1"]),
    book: key,
    depth: z.enum(["4", "8", "12", "20"]),
    opening: z.enum(["lesson", "follow", "deviate", "free"]),
    startAt: z.string().max(120),
    deviations: z.enum(["0", "1", "3"]),
  })
  .refine((o) => paths[o.mode].includes(o.topic))
  .transform(configure);
const versions = { version: time, revision: time };
const assistance = z
  .array(z.object({ ply: time, fen, kind: key, text }))
  .max(5000);
const attempt = z.object({
  id: key,
  date: time,
  success: z.boolean(),
  assisted: z.boolean(),
  kind: kind.optional(),
  help: time.optional(),
  position: fen.optional(),
  stage: stage.optional(),
  aid: assistance.optional(),
  ...versions,
});
const session = z.object({
  id: key,
  player: side,
  options,
  root: fen,
  moves: z.array(move).max(1000),
  started: time,
  date: time.optional(),
  itemId: key.optional(),
  target: kind.optional(),
  kind: kind.optional(),
  bookId: key.optional(),
  help: time,
  errors: time,
  elapsed: time,
  ...versions,
  aid: assistance,
  events: z
    .array(
      z.object({
        ply: time,
        color: side,
        square: z
          .string()
          .regex(/^[a-h][1-8]$/)
          .optional(),
        target: z
          .enum(["success", "miss", "alternative", "incomplete"])
          .optional(),
        before: fen,
        after: fen,
        move,
        text,
        version: time,
      }),
    )
    .max(1000),
});
const item = z.object({
  id: key,
  gameId: key.nullable(),
  fen,
  kind: kind.nullish().transform((v) => v ?? undefined),
  date: time,
  due: time,
  stage,
  policy: key,
  objective: text,
  status: z.enum(["bookmark", "ready", "hidden"]),
  attempts: z.array(attempt).max(10000),
  ...versions,
});
const book = z.object({
  id: key,
  name: z.string().min(1).max(400),
  graph: z.record(key, z.array(move).max(256)),
  roots: z.array(fen).min(1).max(500),
  revision: time,
});
const backup = z.object({
  schema: z.literal(2),
  name: z.string().min(1).max(400),
  active: session.nullable(),
  analysisGame: session.nullish(),
  reports: z.array(session).max(5000),
  archived: z.array(session).max(5000),
  jobs: z.array(session).max(5000),
  items: z.array(item).max(10000),
  history: z.array(text).max(10000),
  attempts: z.array(attempt).max(10000),
  books: z.array(book).max(100),
});
export function decode(raw) {
  if (new TextEncoder().encode(raw).length > 25 * 1024 * 1024)
    throw Error("Maximal 25 MiB");
  const d = backup.parse(JSON.parse(raw));
  for (const list of [d.items, d.reports, d.books, d.jobs, d.attempts])
    if (new Set(list.map((x) => x.id)).size !== list.length)
      throw Error("Doppelte Kennung");
  for (const x of d.items) {
    if (!x.kind && x.status !== "bookmark")
      throw Error("Unbekannter Aufgabentyp");
    if (x.kind && current(x) && x.policy !== x.kind)
      throw Error("Unbekannte Prüfung");
  }
  for (const b of d.books) {
    if (Object.keys(b.graph).length > 20000) throw Error("Repertoire zu groß");
    for (const [position, moves] of Object.entries(b.graph))
      for (const m of moves) replay(position + " 0 1", [m]);
  }
  for (const r of [
    ...d.jobs,
    ...d.reports,
    ...d.archived,
    d.active,
    d.analysisGame,
  ].filter(Boolean)) {
    const open = r === d.active || r === d.analysisGame;
    if (
      r === d.analysisGame &&
      (r.kind ||
        r.options.mode !== "guided" ||
        r.options.length !== "10" ||
        r.player !== "w" ||
        r.root !== new Chess().fen())
    )
      throw Error("Ungültige Analysepartie");
    const g = replay(r.root, r.moves);
    if (
      !open &&
      (r.kind ||
        !gameProgress(
          r.options.length,
          g.history({ verbose: true }).filter((m) => m.color === r.player)
            .length,
          g.isGameOver(),
        ).ready)
    )
      throw Error("Keine vollständige Partie");
    if (
      r.kind &&
      (!paths[r.options.mode].includes(r.kind) || r.kind !== r.options.topic)
    )
      throw Error("Falsches Lernziel");
    if (
      r.itemId &&
      !d.items.some(
        (i) => i.id === r.itemId && i.kind === r.kind && i.fen === r.root,
      )
    )
      throw Error("Aufgabe fehlt");
    if (
      r.events.length &&
      g
        .history({ verbose: true })
        .some(
          (m, i) =>
            r.events[i]?.before !== m.before ||
            r.events[i]?.after !== m.after ||
            r.events[i]?.move !== m.lan ||
            r.events[i]?.color !== m.color,
        )
    )
      throw Error("Ungültige Zeitleiste");
    if (
      r.kind &&
      ((r.kind !== "win" && r.moves.length > 4) ||
        new Chess(r.root).turn() !== r.player) &&
      r === d.active
    )
      throw Error("Veraltete Aufgabe");
    if (r === d.active && r.kind && current(r)) {
      const item = { kind: r.kind, fen: r.root, stage: r.options.stage };
      if (!validateItem(item)) throw Error("Aufgabe nicht verifiziert");
      const task = { ...lesson(r.options, r.player), fen: r.root };
      if (r.kind !== "win")
        for (let i = 0; i < r.moves.length; i++) {
          const allowed = solve(task, r.moves.slice(0, i));
          if (
            !allowed.moves.includes(r.moves[i]) ||
            (i % 2 === 0 && allowed.complete.includes(r.moves[i]))
          )
            throw Error("Ungültige Fortsetzung");
        }
    }
    if (r.bookId && !d.books.some((b) => b.id === r.bookId))
      throw Error("Repertoire fehlt");
    if (r.events.length && r.events.length !== r.moves.length)
      throw Error("Unvollständige Zeitleiste");
    if (!open && !r.date) throw Error("Datum fehlt");
    if (open && g.isGameOver() && !r.kind)
      throw Error("Partie bereits beendet");
  }
  checkActive(d);
  return d;
}
function checkActive(d) {
  if (d.active && d.active.id === d.analysisGame?.id)
    throw Error("Kennung der offenen Partie bereits vergeben.");
  const used = new Set(
    [...d.attempts, ...d.jobs, ...d.reports, ...d.archived].map((x) => x.id),
  );
  for (const row of [d.active, d.analysisGame]) {
    if (!row) continue;
    if (used.has(row.id))
      throw Error("Die offene Partie wurde bereits abgeschlossen.");
  }
}
export function imported(d, base) {
  const next = base ? structuredClone(base) : newLearner(d.name);
  for (const field of ["books", "items", "attempts"]) {
    for (const item of d[field]) {
      const previous = next[field].find((x) => x.id === item.id);
      if (!previous) next[field].push(item);
      else if (canonical(previous) !== canonical(item))
        throw Error("Konflikt bei " + field);
    }
  }
  for (const r of [...d.jobs, ...d.reports]) {
    const existing = [...next.reports, ...next.jobs].find((x) => x.id === r.id);
    if (!existing) next.jobs.push(r);
    else if (
      existing.root !== r.root ||
      existing.player !== r.player ||
      canonical(existing.aid) !== canonical(r.aid) ||
      canonical(existing.options) !== canonical(r.options) ||
      existing.moves.join() !== r.moves.join()
    )
      throw Error("Partiekonflikt");
  }
  for (const r of d.archived)
    if (!next.archived.some((x) => x.id === r.id && x.version === r.version))
      next.archived.push({ ...r, observations: [] });
  for (const field of ["active", "analysisGame"]) {
    if (
      d[field] &&
      next[field] &&
      canonical(d[field]) !== canonical(next[field])
    )
      throw Error("Zwei offene Partien");
    next[field] ??= d[field] ?? null;
  }
  checkActive(next);
  // Preserve identical attempts on the same day while keeping repeated imports idempotent.
  const available = new Map();
  for (const entry of next.history)
    available.set(entry, (available.get(entry) || 0) + 1);
  for (const entry of d.history) {
    if (available.get(entry)) available.set(entry, available.get(entry) - 1);
    else next.history.push(entry);
  }
  return next;
}
function canonical(obj) {
  return JSON.stringify(obj, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
