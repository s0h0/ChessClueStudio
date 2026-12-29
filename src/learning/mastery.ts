import { blank, remember, priority } from "./recall";
import { z } from "zod";
import { hash } from "../quality/audit.ts";
import type { Card } from "../model.ts";
import {
  checkpointForms,
  missions,
  policy,
  byId,
  type Mission,
} from "./catalogue.ts";

const attempt = z.strictObject({
  id: z.string(),
  objective: z.string(),
  revision: z.number(),
  variant: z.string(),
  material: z.string(),
  version: z.number(),
  time: z.number(),
  kind: z.enum([
    "example",
    "practice",
    "checkpoint",
    "hint",
    "training",
    "repeat",
  ]),
  correct: z.boolean(),
  hinted: z.boolean(),
  run: z.int().nonnegative(),
});
export type Attempt = z.infer<typeof attempt>;
export const progressKey = "chessclue.academy.progress.v1";
export interface ProgressStore {
  read: () => Attempt[];
  save: (a: Attempt[]) => void;
  clear: () => void;
}
export const local: ProgressStore = {
  read() {
    return z
      .array(attempt)
      .parse(JSON.parse(localStorage.getItem(progressKey) ?? "[]"));
  },
  save(a) {
    localStorage.setItem(progressKey, JSON.stringify(a));
  },
  clear() {
    localStorage.removeItem(progressKey);
  },
};
export function material(c: Card) {
  return hash([c.objective, c.prerequisites, c.learning, c.front, c.stage]);
}
export function record(
  c: Card,
  kind: Attempt["kind"],
  correct: boolean,
  hinted: boolean,
  run: number,
): Attempt {
  const l = c.learning!;
  return {
    id: c.id,
    objective: c.objective,
    kind,
    correct,
    hinted,
    run,
    revision: l.revision,
    variant: l.variation,
    material: material(c),
    version: policy.version,
    time: Date.now(),
  };
}
export const tasks = (m: Mission) => m.items.map((id) => byId.get(id)!);
function valid(a: Attempt, m: Mission) {
  const c = byId.get(a.id);
  return (
    !!c &&
    a.objective === m.id &&
    c.objective === m.id &&
    m.items.includes(c.id) &&
    a.variant === c.learning!.variation &&
    a.revision === c.learning!.revision &&
    a.material === material(c)
  );
}
export function form(m: Mission, run: number, size = policy.size) {
  const forms = checkpointForms(tasks(m), size);
  return forms[run % forms.length] ?? [];
}
export function passed(
  m: Mission,
  history: Attempt[],
  run: number,
  p = policy,
) {
  const items = form(m, run, p.size);
  const answers = history.filter(
    (a) => a.run === run && a.objective === m.id && a.kind === "checkpoint",
  );
  if (
    items.length !== p.size ||
    answers.length !== p.size ||
    new Set(answers.map((a) => a.variant)).size <
      Math.max(p.minVariants, p.size)
  )
    return false;
  if (
    answers.some(
      (a, i) =>
        a.id !== items[i].id ||
        a.version !== p.version ||
        a.hinted ||
        !valid(a, m),
    ) ||
    history.some(
      (a) =>
        a.run === run && a.kind === "hint" && items.some((c) => c.id === a.id),
    )
  )
    return false;
  const good = answers.filter((a) => a.correct);
  return (
    good.length >= Math.max(p.minCorrect, Math.ceil(p.size * p.ratio)) &&
    m.skills.every((s) =>
      good.some((a) => byId.get(a.id)!.learning!.cue.toUpperCase() === s),
    )
  );
}
export function summary(m: Mission, history: Attempt[]) {
  const h = history.filter(
    (a) => a.objective === m.id && a.kind !== "training",
  );
  const runs = [...new Set(h.map((a) => a.run))];
  const complete = runs.some((r) => passed(m, h, r));
  const run = runs.at(-1) ?? 0;
  const recent = h.filter((a) => a.run === run);
  const answered = recent.filter((a) => a.kind === "checkpoint");
  const stale = recent.some(
    (a) => !valid(a, m) || a.version !== policy.version,
  );
  const finished = answered.length >= policy.size;
  const nextRun = run + Number(stale || finished);
  const active = nextRun === run ? recent : [];
  const stage = complete
    ? "complete"
    : stale || finished
      ? "review"
      : h.length
        ? "progress"
        : "available";
  return {
    complete,
    stage,
    active,
    run: nextRun,
    misses: answered.filter((a) => !a.correct || a.hinted),
  };
}
export function states(history: Attempt[], path = missions) {
  const done = new Set<string>();
  return path.map((m) => {
    const info = summary(m, history);
    const unlocked = m.requires.every((r) => done.has(r));
    if (unlocked && info.complete) done.add(m.id);
    return { ...info, stage: unlocked ? info.stage : "locked", unlocked };
  });
}
export function plan(m: Mission, h: Attempt[]) {
  const s = summary(m, h);
  const intro = tasks(m).filter((c) => c.learning!.activity !== "checkpoint");
  const items = [...intro, ...form(m, s.run)];
  const attempts = s.active.filter((a) => a.kind !== "hint");
  for (const [index, c] of items.entries()) {
    const response = attempts.find(
      (a) => a.id === c.id && a.kind === c.learning!.activity,
    );
    if (!response)
      return {
        c,
        index,
        total: items.length,
        run: s.run,
        kind: c.learning!.activity as Attempt["kind"],
        hinted: s.active.some((a) => a.kind === "hint" && a.id === c.id),
      };
    if (response.kind === "practice" && !response.correct) {
      const latest = attempts.at(-1)!;
      if (
        latest === response ||
        (latest.kind === "repeat" &&
          !latest.correct &&
          attempts
            .slice(attempts.indexOf(response) + 1)
            .every((a) => a.kind === "repeat"))
      ) {
        const alternatives = intro.filter(
          (x) =>
            x !== c &&
            x.learning!.activity === "practice" &&
            (!m.skills.length ||
              x.learning!.cue.toUpperCase() === c.learning!.cue.toUpperCase()),
        );
        const repeat = alternatives[attempts.length % alternatives.length] ?? c;
        return {
          c: repeat,
          index,
          total: items.length,
          run: s.run,
          kind: "repeat" as const,
          hinted: false,
        };
      }
    }
  }
  throw Error("Mission definition is incomplete");
}
function skill(m: Mission, c: Card) {
  return m.skills.length ? c.learning!.cue.toUpperCase() : m.id;
}
export function weakness(m: Mission, h: Attempt[]) {
  const missed = new Map<string, Set<string>>();
  for (const a of h) {
    if (a.kind === "example" || a.kind === "hint" || !valid(a, m)) continue;
    const key = skill(m, byId.get(a.id)!);
    if (!a.correct || a.hinted) {
      missed.delete(key);
      missed.set(key, new Set());
    } else if (missed.get(key)?.add(a.id).size === 2) missed.delete(key);
  }
  return [...missed.keys()].at(-1);
}
export function training(m: Mission, h: Attempt[]) {
  const weak = weakness(m, h);
  const practice = tasks(m).filter(
    (c) =>
      c.learning!.activity === "practice" && (!weak || weak === skill(m, c)),
  );
  const memory = blank();
  for (const a of h) {
    if (
      a.kind === "example" ||
      a.kind === "hint" ||
      a.version !== policy.version ||
      !valid(a, m)
    )
      continue;
    remember(memory, a.id, a.correct);
  }
  return practice.sort(
    (a, b) => priority(memory, a.id) - priority(memory, b.id),
  )[0];
}
