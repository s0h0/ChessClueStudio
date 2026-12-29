import { z } from "zod";
import { Chess } from "chess.js";
import { paths, modeFor } from "./lessons.js";
import { configure } from "./policy.js";
import { restore, records, missed } from "./store.js";
import {
  snapshot,
  practiceItem,
  replay,
  profile,
  current,
} from "./evidence.js";
const dbName = "chessclue.coach.v2";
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
function warning() {
  document.querySelector("#notice").textContent =
    "Speichern fehlgeschlagen. Änderungen sind nur in diesem Tab verfügbar. Bitte sichere dein Profil.";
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
          tx.oncomplete = resolve;
          tx.onabort = reject;
        }),
    )
    .catch(warning);
  return chain;
}
export function learners() {
  return [...memory.values()];
}
export async function activate(next) {
  await chain;
  data = structuredClone(next);
  data.summary = profile(data.reports);
  try {
    localStorage.setItem(dbName + ".current", data.id);
  } catch {
    warning();
  }
  if (!memory.has(data.id)) await persist();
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
  kind: kind.optional(),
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
  name: key,
  graph: z.record(key, z.array(move).max(256)),
  roots: z.array(fen).max(500),
  revision: time,
});
const backup = z.object({
  schema: z.literal(2),
  name: key,
  active: session.nullable(),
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
  for (const b of d.books) {
    if (Object.keys(b.graph).length > 20000) throw Error("Repertoire zu groß");
    for (const [position, moves] of Object.entries(b.graph))
      for (const m of moves) replay(position + " 0 1", [m]);
  }
  for (const r of [...d.jobs, ...d.reports, ...d.archived, d.active].filter(
    Boolean,
  )) {
    const g = replay(r.root, r.moves);
    if (
      r !== d.active &&
      (r.kind ||
        (!g.isGameOver() &&
          (!+r.options.length ||
            g.history({ verbose: true }).filter((m) => m.color === r.player)
              .length < +r.options.length)))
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
      (!current(r) ||
        (r.kind !== "win" && r.moves.length > 4) ||
        new Chess(r.root).turn() !== r.player) &&
      r === d.active
    )
      throw Error("Veraltete Aufgabe");
    if (r.bookId && !d.books.some((b) => b.id === r.bookId))
      throw Error("Repertoire fehlt");
    if (r.events.length && r.events.length !== r.moves.length)
      throw Error("Unvollständige Zeitleiste");
    if (r !== d.active && !r.date) throw Error("Datum fehlt");
    if (r === d.active && g.isGameOver() && !r.kind)
      throw Error("Partie bereits beendet");
  }
  return d;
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
      existing.moves.join() !== r.moves.join()
    )
      throw Error("Partiekonflikt");
  }
  for (const r of d.archived)
    if (!next.archived.some((x) => x.id === r.id && x.version === r.version))
      next.archived.push({ ...r, observations: [] });
  if (d.active && next.active && canonical(d.active) !== canonical(next.active))
    throw Error("Zwei offene Partien");
  next.active ??= d.active;
  next.history = [...new Set([...next.history, ...d.history])];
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
