import { it, expect } from "vitest";
import {
  adventures,
  advance,
  validatePaths,
  nextPath,
  type Evidence,
} from "../src/learning/adventures";
import { example } from "../src/pool/engine";
import { policy } from "../src/learning/catalogue";
it("checks independent evidence and all seven prerequisites after reload", () => {
  const log: Evidence[] = [];
  expect(validatePaths()).toEqual([]);
  for (const [i, p] of adventures.entries()) {
    expect(nextPath(log)).toBe(i);
    const start = p.tasks.length - policy.size;
    for (const [j, e] of p.tasks.entries()) {
      const entry = {
        attempt: crypto.randomUUID(),
        sequence: log.length,
        id: e.family,
        answer: example(e),
        help: false,
        revision: p.revision,
      };
      if (j === start + 1) {
        for (const wrong of [
          { ...entry, help: true },
          { ...entry, answer: "" },
        ]) {
          expect(advance(p, [...log, wrong]).step).toBe(start);
          expect(advance(p, [...log, wrong]).task).toBe(p.alternate[0]);
        }
      }
      log.push(entry);
      expect(advance(p, JSON.parse(JSON.stringify(log))).step).toBe(j + 1);
    }
    expect(advance(p, log).complete).toBe(true);
  }
  expect(nextPath(log)).toBe(-1);
  const paths = structuredClone(adventures);
  paths[0].tasks.pop();
  paths[3].requires = 6;
  expect(validatePaths(paths)).toEqual([3, 6]);
});
import { approved, reportedApproval, revision } from "../scripts/verify-learning.mjs";
it("reports only named, current approvals and tolerates missing metadata", () => {
  const data = { logic: "v1", scope: "1" },
    review = {
      decision: "approved",
      reviewer: "fixture",
      revision: revision(data),
    };
  expect(reportedApproval(undefined, data)).toBe(false);
  expect(reportedApproval("{", data)).toBe(false);
  expect(reportedApproval(JSON.stringify(review), data)).toBe(true);
  expect(approved(null, data)).toBe(false);
  expect(approved(review, data)).toBe(true);
  expect(approved(review, { ...data, logic: "v2" })).toBe(false);
  expect(approved({ ...review, reviewer: "" }, data)).toBe(false);
});
import { readPaths, savePaths, clearPaths } from "../src/learning/adventures";
import { vi } from "vitest";
it("keeps the active log through map navigation without storage", () => {
  vi.stubGlobal("localStorage", {
    setItem() {
      throw Error();
    },
    removeItem() {},
  });
  try {
    const e = {
      id: "test",
      attempt: crypto.randomUUID(),
      sequence: 0,
      help: false,
      answer: "a1",
      revision: "test",
    };
    expect(savePaths([e])).toBe(false);
    expect(readPaths()).toEqual([e]);
    clearPaths();
  } finally {
    vi.unstubAllGlobals();
  }
});
