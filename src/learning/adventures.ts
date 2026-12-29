import { groups, policy } from "./catalogue.ts";
import { betaPool, example, accepts } from "../pool/engine.ts";
import { hash } from "../quality/audit.ts";

// Keep catalogue IDs stable. Special-rule knowledge cards supplement M03 status diagrams.
const formats = [
  ["reach", "move"],
  ["attack", "defend"],
  ["danger", "save"],
  ["status", "fact"],
  ["fork", "pin"],
  ["develop", "mate", "promote"],
  ["safe", "unicorn"],
];
const rules = [27, 23, 24, 29, 30, 31, 38, 46].map((i) => "pool.fact." + i);
export const adventures = formats.map((list, i) => {
  const banks = list.map((f) =>
    f === "fact"
      ? rules.map((id) => betaPool.find((e) => e.family === id)!)
      : betaPool.filter((e) => e.format === f),
  );
  const tasks = banks
    .flatMap((bank) => bank.slice(0, 3))
    .concat(
      Array.from(
        { length: policy.size },
        (_, j) => banks[j % banks.length][3 + Math.floor(j / banks.length)],
      ),
    );
  const alternate = Array.from(
    { length: policy.size },
    (_, j) => banks[j % banks.length][6 + Math.floor(j / banks.length)],
  );
  const group = groups[i + 2];
  return {
    number: i + 3,
    group,
    requires: i + 2,
    tasks,
    alternate,
    revision: hash([group, tasks, alternate, policy, 1]),
  };
});
export function validatePaths(paths = adventures) {
  const required = [
    "M02.reach M02.move",
    "M04.attack M04.defend",
    "M03.danger M03.save",
    "M03.status Knowledge.fact",
    "M05.fork M05.pin",
    "M06.develop M07.mate M07.promote",
    "M08.safe M08.unicorn",
  ];
  return required.flatMap((row, i) => {
    const p = paths[i],
      ids = row.split(" ");
    if (
      !p ||
      p.alternate.length !== policy.size ||
      p.alternate.some(
        (e, j) =>
          !e ||
          e.card.objective !== ids[j % ids.length] ||
          !accepts(e, example(e)) ||
          p.tasks.includes(e),
      ) ||
      paths.length !== 7 ||
      p.number !== i + 3 ||
      p.requires !== i + 2 ||
      p.tasks.length !== ids.length * 3 + policy.size ||
      new Set(p.tasks.map((e) => e?.family)).size !== p.tasks.length
    )
      return [i + 3];
    return p.tasks.every(
      (e, j) =>
        e &&
        e.card.objective ===
          ids[
            j < ids.length * 3
              ? Math.floor(j / 3)
              : (j - ids.length * 3) % ids.length
          ] &&
        e.card.explanation.de &&
        e.card.explanation.en &&
        accepts(e, example(e)),
    )
      ? []
      : [i + 3];
  });
}
export type Evidence = {
  attempt: string;
  sequence: number;
  id: string;
  answer: string;
  help: boolean;
  revision: string;
};
export const pathKey = "chessclue.adventures.v1";
export function advance(p: (typeof adventures)[number], log: Evidence[]) {
  let step = 0,
    independent = 0,
    assisted = 0,
    errors = 0,
    run = 0;
  const exam = p.tasks.length - policy.size;
  const task = () =>
    run % 2 && step >= exam ? p.alternate[step - exam] : p.tasks[step];
  for (const a of log) {
    const e = task();
    if (
      !e ||
      !a ||
      a.revision !== p.revision ||
      a.id !== e.family ||
      typeof a.answer !== "string" ||
      typeof a.help !== "boolean"
    )
      continue;
    if (step < exam && step % 3 === 0) {
      step++;
      continue;
    }
    if (!accepts(e, a.answer) || (step >= exam && a.help)) {
      errors++;
      if (step >= exam) {
        independent -= step - exam;
        step = exam;
        run++;
      }
      continue;
    }
    if (a.help) assisted++;
    else independent++;
    step++;
  }
  return {
    task: task(),
    step,
    independent,
    assisted,
    errors,
    complete: step === p.tasks.length,
  };
}
let fallback: Evidence[] | undefined;
export function clearPaths() {
  fallback = undefined;
  localStorage.removeItem(pathKey);
}
export function savePaths(log: Evidence[]) {
  try {
    localStorage.setItem(pathKey, JSON.stringify(log));
    fallback = undefined;
    return true;
  } catch {
    fallback = log;
    return false;
  }
}
export function readPaths(): Evidence[] {
  if (fallback) return fallback;
  try {
    const data = JSON.parse(localStorage.getItem(pathKey) ?? "[]");
    if (!Array.isArray(data)) return [];
    if (data.some((a) => !a?.attempt)) {
      const migrated = data
        .filter(Boolean)
        .map((a, i) => ({
          ...a,
          attempt: a.attempt ?? crypto.randomUUID(),
          sequence: i,
        }));
      savePaths(migrated);
      return migrated;
    }
    return data;
  } catch {
    return [];
  }
}
export function nextPath(log: Evidence[]) {
  return adventures.findIndex((p) => !advance(p, log).complete);
}
