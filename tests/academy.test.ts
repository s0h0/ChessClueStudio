import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { audit } from "../src/quality/audit";
import { correct, expected } from "../src/quality/rules";
import { quiz, publicSamples } from "../src/quality/content";
import { academy, missions, policy, byId } from "../src/learning/catalogue";
import {
  passed,
  states,
  record,
  form,
  material,
  summary,
  plan,
  tasks,
  training,
} from "../src/learning/mastery";
import { parse, reviews } from "../src/model";
describe("quality gate", () => {
  it("preserves v2 without learning data and rejects invalid response shapes", () => {
    expect(parse(structuredClone(publicSamples))).toEqual(publicSamples);
    const p = structuredClone(academy);
    p.cards[0].learning!.accepted = ["a9"];
    expect(audit(p).ready).toBe(false);
  });
  it("recomputes all public geometries and accounts for every variant", () => {
    for (const c of [...quiz.cards, ...academy.cards])
      expect(expected(c).sort()).toEqual([...c.learning!.accepted].sort());
    expect(quiz.cards.length).toBe(13);
    const r = audit(academy, "academy", missions);
    expect(r.findings).toEqual([]);
    const baseline = JSON.parse(
      readFileSync("docs/quality-baseline.json", "utf8"),
    );
    for (const [id, value] of r.fingerprints) expect(baseline[id]).toBe(value);
  });
  it("rejects missing prerequisites, cycles, sequence gaps and missing transfer", () => {
    const m = structuredClone(missions),
      p = structuredClone(academy);
    m[0].requires = [m[1].id, "absent"];
    m[1].items.reverse();
    p.cards = p.cards.filter(
      (c) => c.objective !== m[2].id || c.stage !== "P5",
    );
    const r = audit(p, "academy", m);
    expect(r.ready).toBe(false);
    expect(r.findings.map((f) => f.rule)).toEqual(
      expect.arrayContaining([
        "cycle",
        "requires-absent",
        "sequence",
        "missing-P5",
        "mastery",
        "membership",
      ]),
    );
  });
  it("tracks created, resolved, changed and downstream stale reviews without layout churn", () => {
    const p = structuredClone(academy);
    const a = audit(p);
    const last = p.cards.at(-1)!;
    last.checks = [...reviews];
    last.approved = true;
    last.reviewFingerprint = a.fingerprints.get(last.id);
    p.layout.font += 1;
    const b = audit(p, "studio", [], a);
    expect(b.changed).toEqual([]);
    p.cards[20].explanation.en = "";
    const c = audit(p, "studio", [], b);
    expect(c.cache.get(last.id)).toBe(b.cache.get(last.id));
    expect(c.changed).toContain(last.id);
    expect(c.changed).not.toContain(p.cards[0].id);
    expect(
      c.findings.some((f) => f.status === "new" && f.rule === "stale"),
    ).toBe(true);
    p.cards[20].explanation.en = academy.cards[20].explanation.en;
    expect(
      audit(p, "studio", [], c).findings.some(
        (f) => f.rule === "stale" && f.status === "resolved",
      ),
    ).toBe(true);
  });
  it("finds reversed orientation, faulty hints, ambiguous answers and illegal moves", () => {
    const p = structuredClone(quiz);
    p.cards[0].front[0].orientation = "white";
    p.cards[0].hints[0].de = p.cards[0].answer.de;
    p.cards[2].learning!.accepted.push("d7");
    p.cards[6].move = "e1e8";
    const r = audit(p, "quiz");
    expect(r.findings.map((f) => f.rule)).toEqual(
      expect.arrayContaining(["orientation", "targets", "leak-de"]),
    );
    expect(r.findings.some((f) => f.evidence.includes("Illegal"))).toBe(true);
  });
  it("requires complete multiple selections and honors alternatives", () => {
    const c = structuredClone(quiz.cards[11]);
    expect(correct(c, ["f6"])).toBe(false);
    expect(correct(c, ["f6", "c5"])).toBe(true);
    c.learning!.response = "one";
    expect(correct(c, ["f6"])).toBe(true);
  });
});
describe("revision aware progression", () => {
  const m = missions[0];
  const attempts = (i = 0) =>
    form(missions[i], 0).map((c) => record(c, "checkpoint", true, false, 0));
  it("requires distinct current unaided first attempts, replay never erases a pass", () => {
    const h = attempts();
    expect(states([])[1].unlocked).toBe(false);
    expect(states(h)[1].unlocked).toBe(true);
    expect(passed(m, h, 0, { ...policy, version: 2 })).toBe(false);
    expect(passed(m, h.slice(1), 0)).toBe(false);
    expect(passed(m, Array(5).fill(h[0]), 0)).toBe(false);
    expect(passed(m, [...h, h[0]], 0)).toBe(false);
    h[1].correct = false;
    expect(passed(m, h, 0)).toBe(true);
    h[2].correct = false;
    expect(passed(m, h, 0)).toBe(false);
    expect(form(m, 1).every((c) => !h.some((a) => a.id === c.id))).toBe(true);
    expect(summary(m, h).stage).toBe("review");
    expect(
      summary(m, [...attempts(), ...h.map((a) => ({ ...a, run: 1 }))]).complete,
    ).toBe(true);
  });
  it("does not allow training or hint reset by a reload to earn mastery", () => {
    const h = attempts();
    expect(
      passed(
        m,
        h.map((a) => ({ ...a, kind: "training" })),
        0,
      ),
    ).toBe(false);
    expect(
      passed(m, [record(form(m, 0)[0], "hint", false, true, 0), ...h], 0),
    ).toBe(false);
    h[0].hinted = true;
    expect(passed(m, h, 0)).toBe(false);
  });
  it("protects the single occurrence of a required piece", () => {
    const h = attempts(3);
    h[2].correct = false;
    expect(passed(missions[3], h, 0)).toBe(false);
  });
  it("keeps typo corrections, retires semantic revisions and ignores quiz points", () => {
    const h = attempts(),
      c = structuredClone(byId.get(h[0].id)!);
    c.question.de += "!";
    c.editions[0].points = 5;
    expect(material(c)).toBe(h[0].material);
    c.learning!.revision++;
    expect(material(c)).not.toBe(h[0].material);
    h[0].revision++;
    expect(states(h)[0].stage).toBe("review");
    expect(states(h)[1].unlocked).toBe(false);
  });
  it("varies retries after errors and targets the failed piece", () => {
    const items = tasks(m);
    const h = [
      record(items[0], "example", false, false, 0),
      record(items[1], "practice", false, false, 0),
    ];
    expect(plan(m, h).kind).toBe("repeat");
    expect(plan(m, h).c.id).not.toBe(items[1].id);
    const h2 = attempts(3);
    h2[0].correct = false;
    expect(training(missions[3], h2).learning!.cue.toUpperCase()).toBe("K");
  });
});
import { weakness } from "../src/learning/mastery";
it("requires fresh partial and legacy checks", () => {
  const p = structuredClone(publicSamples),
    c = p.cards[0];
  c.checks = ["Chess"];
  expect(audit(p).findings.some((f) => f.rule === "stale")).toBe(true);
  c.reviewFingerprint = audit(p).fingerprints.get(c.id);
  expect(audit(p).findings.some((f) => f.rule === "stale")).toBe(false);
  c.question.de += "?";
  expect(audit(p).findings.some((f) => f.rule === "stale")).toBe(true);
});
it("audits the actual item order rather than the project array", () => {
  const path = structuredClone(missions),
    m = path[3];
  const sorted = m.items
    .slice(9)
    .sort((a, b) =>
      byId
        .get(a)!
        .learning!.cue.toUpperCase()
        .localeCompare(byId.get(b)!.learning!.cue.toUpperCase()),
    );
  m.items.splice(9, 10, ...sorted);
  expect(
    audit(academy, "academy", path).findings.some((f) => f.rule === "skills"),
  ).toBe(true);
});
it("separates piece sets, balances directions and introduces distractors before assessment", () => {
  for (const r of [0, 1]) {
    const keys = form(missions[3], r).map((c) => c.answer.de);
    expect(
      form(missions[4], r).filter((c, i) => correct(c, [keys[i]])).length,
    ).toBeLessThan(4);
    expect(
      new Set(form(missions[0], r).map((c) => c.learning!.cue.split(" ")[0]))
        .size,
    ).toBe(4);
  }
  for (const i of [3, 4])
    for (const side of ["white", "black"]) {
      const set = tasks(missions[i]).filter(
        (c) => c.stage === "P5" && c.front[0].orientation === side,
      );
      expect(new Set(set.map((c) => c.learning!.cue.toUpperCase())).size).toBe(
        3,
      );
    }
  expect(
    tasks(missions[4])[8].front[0].fen.split(" ")[0].match(/[a-z]/gi),
  ).toHaveLength(6);
  for (const c of academy.cards) {
    expect(c.explanation.de).not.toContain("Reihe. Reihe");
    expect(c.explanation.en).not.toMatch(/to the (up|down)/);
  }
});
it("retires training recommendations only after varied unaided recovery", () => {
  const m = missions[3],
    h = [record(form(m, 0)[0], "checkpoint", false, false, 0)];
  for (let i = 0; i < 2; i++) {
    expect(weakness(m, h)).toBe("K");
    h.push(record(training(m, h), "training", true, false, 0));
  }
  expect(weakness(m, h)).toBeUndefined();
  expect(training(m, h).learning!.cue.toUpperCase()).not.toBe("K");
});
