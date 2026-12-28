import { z } from "zod";
import { wire, version } from "../pool/engine";
import {
  catalogue,
  levels,
  rules,
  validName,
  icons,
  type Snapshot,
} from "./game";
const index = (n: number) => z.int().min(0).max(n);
const player = z.object({
  id: z.uuid(),
  name: z.string().refine(validName),
  icon: index(icons.length - 1),
  online: z.boolean(),
  ready: z.boolean(),
  answered: z.boolean(),
  score: index(60),
  hearts: index(3),
  history: z
    .array(
      z.object({
        square: z.union([z.literal(""), z.string().max(192).regex(wire)]),
        points: index(6),
      }),
    )
    .max(10),
});
const state: z.ZodType<Snapshot> = z.object({
  players: z.array(player).min(1).max(8),
  settings: z.object({
    mode: z.enum(Object.keys(rules) as (keyof typeof rules)[]),
    level: z.enum(Object.keys(levels) as (keyof typeof levels)[]),
    count: z.union([z.literal(5), z.literal(10)]),
    seconds: index(60),
  }),
  phase: z.enum(["lobby", "countdown", "play", "review", "result", "closed"]),
  current: z.object({
    index: index(4),
    id: z.string().refine((id) => catalogue.has(id)),
    version: z.literal(version),
  }),
  round: index(9),
  remaining: index(60),
  paused: z.boolean(),
  goal: index(480),
  revision: z.int().nonnegative(),
  notice: z.enum([
    "",
    "Jemand hat die Partie verlassen. Ihr könnt neu starten.",
  ]),
});
export const incoming = z
  .object({ id: z.uuid(), state })
  .refine(
    ({ id, state: s }) =>
      s.players.some((p) => p.id === id) &&
      (s.phase !== "result" || s.players.length >= 2) &&
      (s.phase !== "review" ||
        s.players.every((p) => p.history.length === s.round + 1)),
  );
