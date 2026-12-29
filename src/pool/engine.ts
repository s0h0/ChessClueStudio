import { pool, single, sets, type Exercise } from "./catalogue.ts";

import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
export const digest = (items: Exercise[]) =>
  "pool-1-" +
  bytesToHex(sha256(new TextEncoder().encode(JSON.stringify(items)))).slice(
    0,
    20,
  );
// Exact public synthetic beta set only. No Studio/vault records or checkpoints.
export const betaDigest = "pool-1-838118fac7e156967f20";
export const version = digest(pool);
export const betaPool = version === betaDigest ? pool : [];
export const themes = [
  "Gemischt",
  "Grundlagen",
  "Taktik",
  "Entdecken",
  "Wissen",
  "Partner",
] as const;
export type Theme = (typeof themes)[number];
export function available(theme: string) {
  return betaPool.filter((e) => {
    const { format: f, card } = e;
    switch (theme) {
      case "Grundlagen":
        return ["locate", "identify", "block"].includes(f);
      case "Taktik":
        return ["save", "defend", "fork", "place", "pin", "safe"].includes(f);
      case "Gemischt":
        return single.includes(f);
      case "Entdecken":
        return true;
      case "Wissen":
        return f === "fact";
      case "Partner":
        return f === "team";
      default:
        return theme === f || theme === card.module;
    }
  });
}
export function capacityFor(items: Exercise[]) {
  const families = new Set<string>(),
    positions = new Set<string>();
  for (const e of items) {
    const fen = e.card.front[0]?.fen.split(" ")[0];
    if (families.has(e.family) || positions.has(fen)) continue;
    families.add(e.family);
    if (fen) positions.add(fen);
  }
  return families.size;
}
export function draw(
  theme: string,
  count: number,
  previous: Exercise[] = [],
  random = Math.random,
  items = available(theme),
  preference?: (e: Exercise, slot: number, normalCost: number) => number,
) {
  const old = new Set(previous.map((e) => e.family));
  const candidates = items.map((e) => ({
    e,
    r: random(),
  }));
  const chosen: Exercise[] = [];
  const used = new Set<string>(),
    boards = new Set<string>(),
    formats = new Map<string, number>();
  const cost = ({ e, r }: (typeof candidates)[number]) => {
    const normal =
      Number(old.has(e.family)) * 100 + (formats.get(e.format) ?? 0) + r;
    return preference ? preference(e, chosen.length, normal) : normal;
  };
  for (let i = 0; i < count; i++) {
    let best = Infinity,
      pick: Exercise | undefined;
    for (const candidate of candidates) {
      const { e } = candidate;
      if (used.has(e.family) || boards.has(e.card.front[0]?.fen.split(" ")[0]))
        continue;
      const n = cost(candidate);
      if (n < best) {
        best = n;
        pick = e;
      }
    }
    if (!pick) throw Error("Not enough distinct exercises");
    used.add(pick.family);
    if (pick.card.front.length)
      boards.add(pick.card.front[0].fen.split(" ")[0]);
    formats.set(pick.format, (formats.get(pick.format) ?? 0) + 1);
    chosen.push(pick);
  }
  return chosen;
}
export function branches(e: Exercise) {
  return [...new Set(e.solutions.map((line) => line.slice(6, 11)))];
}
export function example(e: Exercise) {
  if (e.format !== "two") return e.solutions[0];
  return [
    e.solutions[0].slice(0, 5),
    ...branches(e).map((reply) =>
      e.solutions.find((s) => s.slice(6, 11) === reply)!.slice(12),
    ),
  ].join(" ");
}
export function accepts(e: Exercise, response: string) {
  if (!response || response.length > 192) return false;
  if (sets.includes(e.format))
    return e.solutions.some(
      (s) =>
        s.split(" ").sort().join(" ") === response.split(" ").sort().join(" "),
    );
  if (e.format === "two") {
    const reply = branches(e);
    return (
      response.length === 5 + reply.length * 6 &&
      reply.every((r, i) =>
        e.solutions.includes(
          response.slice(0, 5) +
            " " +
            r +
            " " +
            response.slice(6 + i * 6, 11 + i * 6),
        ),
      )
    );
  }
  return e.solutions.includes(response);
}
export const wire =
  /^(?:[a-h][1-8](?: [a-h][1-8]){0,63}|[QRBNPqrbnp] [a-h][1-8]|india|greece|egypt|sixtyfour|forty|eighty|yes|no|mate|stale|free|check|[0-9]{1,2})$/;
export function validResponse(e: Exercise, s: unknown): s is string {
  if (typeof s !== "string" || s.length > 192 || !wire.test(s)) return false;
  switch (e.format) {
    case "fact":
      return e.card.options.some((o) => o.id === s);
    case "status":
      return ["mate", "stale", "free", "check"].includes(s);
    case "count":
      return /^\d{1,2}$/.test(s);
    case "memory":
      return s.length === 4;
    case "team":
      return /^[a-h][1-8]( [a-h][1-8]){0,2}$/.test(s);
    default:
      return (
        /^[a-h][1-8]/.test(s) &&
        (single.includes(e.format) ? s.length === 2 : true)
      );
  }
}
