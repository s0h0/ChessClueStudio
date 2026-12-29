import { checkpointForms } from "../learning/catalogue.ts";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import { issues, parse, reviews, type Project, type Card } from "../model.ts";
import { type Mission, policy, stages } from "../learning/catalogue.ts";
import { deckCards } from "../order.ts";
import { expected } from "./rules.ts";
export const version = "didactics-1";
export const hash = (value: unknown) =>
  bytesToHex(
    sha256(
      new TextEncoder().encode(
        JSON.stringify(value, (_, v) =>
          v && typeof v === "object" && !Array.isArray(v)
            ? Object.fromEntries(
                Object.entries(v).sort(([a], [b]) =>
                  a < b ? -1 : a > b ? 1 : 0,
                ),
              )
            : v,
        ),
      ),
    ),
  );
const prereq = (v: string) =>
  v
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
type Problem = {
  rule: string;
  evidence: string;
  recommendation: string;
  severity: "blocker" | "warning";
};
export type Finding = Problem & {
  id: string;
  entity: string;
  scope: "exercise" | "objective" | "project";
  status: "new" | "existing" | "resolved";
  revision: string;
};
export type Scope = "studio" | "academy" | "quiz" | "samples";
function inspect(c: Card, p: Project, scope: Scope) {
  const errors: Problem[] = [];
  function add(
    rule: string,
    evidence: string,
    recommendation: string,
    severity: Problem["severity"] = "blocker",
  ) {
    errors.push({ rule, evidence, recommendation, severity });
  }
  for (const msg of issues(c, p))
    add(
      "content-" + hash(msg).slice(0, 10),
      msg,
      "Correct the indicated field and recheck.",
    );
  const b = c.front[0],
    l = c.learning;
  if ((scope === "academy" || scope === "quiz") && !l)
    add("metadata", "No learning contract", "Declare answer semantics.");
  if (l) {
    let targets: string[] = [];
    try {
      targets = expected(c);
    } catch {
      /* invalid board already reported */
    }
    const same = (values: string[]) =>
      hash([...values].sort()) === hash([...l.accepted].sort());
    if (
      !same(targets) ||
      new Set(l.accepted).size !== l.accepted.length ||
      (l.response === "all" && l.accepted.length < 2)
    )
      add(
        "targets",
        "Computed targets disagree with the answer contract",
        "Recheck rule, alternatives and board.",
      );
    if (
      !same(
        c.back[0]?.marks
          .filter((m) => m.role === "solution" && m.shape === "square")
          .map((m) => m.from) ?? [],
      ) ||
      b?.orientation !== c.back[0]?.orientation ||
      b?.fen !== c.back[0]?.fen
    )
      add(
        "diagram",
        "Solution markers or perspective disagree",
        "Align the two diagrams.",
      );
    if (
      (l.rule === "coordinate" &&
        (!b?.coordinates ||
          b.orientation !==
            (c.objective === "M01.black" ? "black" : "white"))) ||
      (l.rule === "direction" &&
        (b?.orientation !== "white" ||
          b.marks.length !== 1 ||
          b.marks[0].shape !== "circle"))
    )
      add(
        "orientation",
        "Unexpected view or missing cue",
        "Match the stated perspective.",
      );
    if (
      scope === "academy" &&
      (c.hints.length < 2 ||
        l.activity !==
          (c.stage === "P1"
            ? "example"
            : c.stage === "P5"
              ? "checkpoint"
              : "practice"))
    )
      add(
        "scaffold",
        "Wrong stage or incomplete hints",
        "Check practice and assessment roles.",
      );
    if (scope !== "studio" && l.provenance !== "ChessClue original · synthetic")
      add("rights", "Unknown provenance", "Only use cleared originals.");
  }
  for (const lang of p.languages) {
    const a = c.answer[lang]?.trim() || "",
      q = c.question[lang] || "",
      h = c.hints.map((x) => x[lang]?.trim() || "");
    if (!c.action && !c.explanation[lang]?.trim())
      add(
        "explanation-" + lang,
        "Missing explanation",
        "Explain why the answer works.",
      );
    if (
      l &&
      (a !== l.accepted.join(", ") ||
        (l.rule === "coordinate" && !q.includes(l.cue)))
    )
      add(
        "answer-" + lang,
        "Prompt or answer disagrees with rule",
        "Align localized text.",
      );
    if (
      h.some(
        (x) => x && a && (x === a || (/^[a-h][1-8]$/.test(a) && x.includes(a))),
      ) ||
      (a && q.trim() === a)
    )
      add(
        "leak-" + lang,
        "Possible literal answer leakage",
        "Check the question and hints.",
        l ? "blocker" : "warning",
      );
    if (new Set(h).size !== h.length)
      add("hints-" + lang, "Repeated hint", "Add a different cue.", "warning");
  }
  return errors;
}
type Cache = Map<string, { key: string; problems: Problem[] }>;
export type Snapshot = {
  fingerprints: Map<string, string>;
  findings: Finding[];
  cache: Cache;
};
export function audit(
  p: Project,
  scope: Scope = "studio",
  path: Mission[] = [],
  previous?: Snapshot,
) {
  const findings: Finding[] = [],
    fingerprints = new Map<string, string>(),
    cache: Cache = new Map();
  const prior = new Map(
    previous?.findings
      .filter((f) => f.status !== "resolved")
      .map((f) => [f.id, f]),
  );
  function report(
    entity: string,
    rule: string,
    evidence: string,
    recommendation: string,
    where: Finding["scope"] = "objective",
    severity: Problem["severity"] = "blocker",
  ) {
    const id = [scope, where, encodeURIComponent(entity), rule].join("/");
    if (findings.some((f) => f.id === id)) return;
    findings.push({
      id,
      entity,
      rule,
      evidence,
      recommendation,
      scope: where,
      severity,
      status: prior.delete(id) ? "existing" : "new",
      revision: fingerprints.get(entity) ?? version,
    });
  }
  const result = () => ({
    scope,
    policy: version,
    cache,
    fingerprints,
    coverage,
    findings: [
      ...findings,
      ...Array.from(prior.values(), (f) => ({
        ...f,
        status: "resolved" as const,
      })),
    ],
    changed: [
      ...new Set([
        ...fingerprints.keys(),
        ...(previous?.fingerprints.keys() ?? []),
      ]),
    ].filter((id) => previous?.fingerprints.get(id) !== fingerprints.get(id)),
    ready: !findings.some((f) => f.severity === "blocker"),
    semanticReview: "Independent and human sign-off required",
  });
  const coverage: {
    objective: string;
    module: string;
    stages: number[];
    difficulty: number[];
    types: string[];
    checkpoints: number;
  }[] = [];
  try {
    parse(p);
  } catch {
    report(
      "project",
      "schema",
      "Invalid schema, IDs or membership",
      "Validate canonical JSON.",
      "project",
    );
    return result();
  }
  const graph = new Map<string, Set<string>>(),
    groups = new Map<string, Card[]>(),
    seen = new Map<string, string>(),
    raw = new Map<string, string>();
  const add = (id: string) => {
    if (!graph.has(id)) {
      graph.set(id, new Set());
      groups.set(id, []);
    }
  };
  for (const m of path) {
    add(m.id);
    for (const r of m.requires) graph.get(m.id)!.add(r);
  }
  const ordered =
    scope === "academy"
      ? path.flatMap((m) => m.items)
      : p.cards.map((c) => c.id);
  if (
    scope === "academy" &&
    (path.length !== new Set(path.map((m) => m.id)).size ||
      ordered.length !== p.cards.length ||
      new Set(ordered).size !== ordered.length ||
      p.cards.some((c) => !ordered.includes(c.id)))
  )
    report(
      "catalogue",
      "membership",
      "Missing, repeated or orphaned items",
      "Restore mission references.",
      "project",
    );
  for (const c of p.cards) {
    const { checks, approved, reviewFingerprint, legacy, editions, ...body } =
      c;
    const key = hash([
      version,
      scope,
      p.languages,
      body,
      editions.map((e) => e.deck),
      c.legacy?.Order,
    ]);
    const old = previous?.cache.get(c.id);
    cache.set(
      c.id,
      old?.key === key ? old : { key, problems: inspect(c, p, scope) },
    );
    raw.set(c.id, key);
    if (!c.action) {
      add(c.objective);
      groups.get(c.objective)!.push(c);
      for (const r of prereq(c.prerequisites)) graph.get(c.objective)!.add(r);
      const identity = hash([
        c.question,
        c.options.map((o) => o.text),
        c.front,
        c.picture,
        c.visual,
      ]);
      if (seen.has(identity))
        report(
          c.id,
          "duplicate",
          "Same task as " + seen.get(identity),
          "Use another position.",
          "exercise",
          scope === "studio" ? "warning" : "blocker",
        );
      seen.set(identity, c.id);
    }
  }
  const orders = p.decks.map((d) => deckCards(p, d.id));
  const dependencies = new Map<string, string>();
  for (const [id, refs] of graph) {
    const cards = groups.get(id)!,
      m = path.find((x) => x.id === id);
    const closure = new Set<string>();
    function visit(r: string) {
      if (closure.has(r)) return;
      closure.add(r);
      for (const a of graph.get(r) ?? []) visit(a);
    }
    refs.forEach(visit);
    if (closure.has(id))
      report(id, "cycle", "Circular prerequisites", "Remove a dependency.");
    for (const r of refs)
      if (!graph.has(r))
        report(
          id,
          "requires-" + r,
          "Missing prerequisite " + r,
          "Add the objective or correct its ID.",
        );
    const related = new Set([...closure, id]);
    dependencies.set(
      id,
      hash([
        path.filter((x) => related.has(x.id)),
        orders.map((order) =>
          order
            .filter((c) => related.has(c.objective))
            .map((c) => [c.id, raw.get(c.id)]),
        ),
      ]),
    );
    const counts = stages.map((s) => cards.filter((c) => c.stage === s).length);
    const cp = cards.filter((c) => c.learning?.activity === "checkpoint");
    coverage.push({
      module: m?.module || cards[0]?.module || "",
      objective: id,
      stages: counts,
      difficulty: stages.map(
        (_, i) => cards.filter((c) => c.difficulty === i + 1).length,
      ),
      types: [...new Set(cards.map((c) => c.learning?.rule ?? c.kind))],
      checkpoints: cp.length,
    });
    if (scope === "academy" || scope === "studio") {
      for (const [i, n] of counts.entries())
        if (!n)
          report(
            id,
            "missing-" + stages[i],
            "No " + stages[i] + " exercise",
            "Add an example or application, or review applicability.",
            "objective",
            scope === "academy" ? "blocker" : "warning",
          );
    }
    if (scope === "academy") {
      if (
        !m ||
        m.module !== "M01" ||
        !cards.length ||
        cards.some(
          (c) =>
            !m.items.includes(c.id) ||
            c.module !== m.module ||
            hash(prereq(c.prerequisites)) !== hash(m.requires),
        )
      )
        report(
          id,
          "mapping",
          "Mission and card metadata disagree",
          "Restore canonical references.",
        );
      if (
        m &&
        m.requires.some(
          (r) => path.findIndex((x) => x.id === r) >= path.indexOf(m),
        )
      )
        report(id, "order", "Prerequisite taught later", "Reorder missions.");
      if (
        new Set(cp.map((c) => c.learning!.variation)).size <
        Math.max(policy.minVariants, 2 * policy.size)
      )
        report(
          id,
          "mastery",
          "Insufficient distinct checkpoints",
          "Supply two varied forms.",
        );
      const forms = checkpointForms(
        m?.items.flatMap((item) => cards.filter((c) => c.id === item)) ?? [],
      );
      for (const form of forms)
        if (
          form.length !== policy.size ||
          m?.skills.some(
            (s) => !form.some((c) => c.learning!.cue.toUpperCase() === s),
          )
        )
          report(
            id,
            "skills",
            "Checkpoint omits a required piece",
            "Cover every piece on each form.",
          );
    }
  }
  for (const order of scope === "academy"
    ? [ordered.flatMap((id) => p.cards.filter((c) => c.id === id))]
    : orders) {
    const last = new Map<string, Card>();
    for (const c of order) {
      const old = last.get(c.objective);
      function issue(rule: string, e: string) {
        report(
          c.id,
          rule,
          e,
          "Review teaching order.",
          "exercise",
          scope === "academy" ? "blocker" : "warning",
        );
      }
      if (old?.stage && c.stage && old.stage > c.stage)
        issue("sequence", "Earlier stage follows a later one");
      if (old && old.difficulty > 0 && c.difficulty > old.difficulty + 1)
        issue("jump", "Difficulty jumps by multiple levels");
      if (prereq(c.prerequisites).some((r) => !last.has(r)))
        issue("prior", "Prerequisite absent earlier in sequence");
      last.set(c.objective, c);
    }
  }
  for (const c of p.cards) {
    fingerprints.set(
      c.id,
      hash([raw.get(c.id), dependencies.get(c.objective)]),
    );
    for (const x of cache.get(c.id)!.problems)
      report(
        c.id,
        x.rule,
        x.evidence,
        x.recommendation,
        "exercise",
        x.severity,
      );
    if (
      (c.approved && !reviews.every((r) => c.checks.includes(r))) ||
      ((c.approved || c.checks.length > 0) &&
        c.reviewFingerprint !== fingerprints.get(c.id))
    )
      report(
        c.id,
        "stale",
        "Review has no matching content and dependency fingerprint",
        "Reopen and repeat independent review.",
        "exercise",
      );
  }
  return result();
}
