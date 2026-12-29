import { legend, pieceOpacity } from "./annotations.ts";
import { annotationProblems } from "./legacyChecks.ts";
import type { Card } from "./model.ts";

export function inventory(cards: Card[]) {
  const unknown = new Set<string>();
  const shapes = new Set<string>();
  let marks = 0,
    opacity = 0;
  const geometry = cards.map((c) => {
    if (c.legacy) {
      for (const problem of annotationProblems(c.legacy)) unknown.add(problem);
      for (const key of ["QuestionFenStyle", "AnswerFenStyle"])
        opacity += Object.keys(pieceOpacity(c.legacy[key])).length;
    }
    return [
      c.id,
      ...[c.front, c.back].map((side) =>
        side.map((b) => [
          b.fen,
          b.orientation,
          ...b.marks.map((m) => {
            marks++;
            shapes.add(m.shape);
            if (!Object.hasOwn(legend, m.role)) unknown.add("unknown role");
            if (!["bent", "arrow", "square", "circle"].includes(m.shape))
              unknown.add("unknown shape");
            return [m.from, m.to, m.shape, m.role, m.stage];
          }),
        ]),
      ),
    ];
  });
  return {
    cards: cards.length,
    marks,
    opacity,
    shapes: [...shapes].sort(),
    unknown: [...unknown],
    geometry,
  };
}

export function compareAnnotations(source: Card[], result: Card[]) {
  const issues: { id: string; problem: string }[] = [];
  const byId = new Map(result.map((c) => [c.id, c]));
  let lost = 0;
  const sourceIds = new Set(source.map((c) => c.id));
  for (const c of result) {
    if (!sourceIds.has(c.id))
      issues.push({ id: c.id, problem: "Unexpected card" });
    for (const problem of inventory([c]).unknown)
      issues.push({ id: c.id, problem });
  }
  if (sourceIds.size !== source.length || byId.size !== result.length)
    issues.push({ id: "batch", problem: "Duplicate ID" });
  for (const c of source) {
    const report = (problem: string) => issues.push({ id: c.id, problem });
    const next = byId.get(c.id);
    if (!next) {
      lost += inventory([c]).marks;
      report("Missing card");
      continue;
    }
    for (const side of ["front", "back"] as const) {
      if (c[side].length !== next[side].length)
        report(side + " board count changed");
      c[side].forEach((board, i) => {
        const b = next[side][i],
          at = side + " " + (i + 1);
        if (!b || board.fen !== b.fen || board.orientation !== b.orientation)
          report(at + " position or orientation changed");
        const sig = (m: (typeof board.marks)[number]) =>
          JSON.stringify([m.from, m.to, m.role, m.shape, m.stage]);
        const existing = b?.marks.map(sig) ?? [];
        board.marks.forEach((m, j) => {
          const index = existing.indexOf(sig(m));
          if (index < 0) {
            lost++;
            report(at + " lost or changed mark " + (j + 1));
          } else existing.splice(index, 1);
        });
        if (existing.length) report(at + " unexpected marks");
        else if (
          b &&
          board.marks.some((m, j) => sig(m) !== sig(b.marks[j] ?? m))
        )
          report(at + " mark order changed");
      });
    }
    for (const key of ["QuestionFenStyle", "AnswerFenStyle"])
      if (
        JSON.stringify(pieceOpacity(c.legacy?.[key])) !==
        JSON.stringify(pieceOpacity(next.legacy?.[key]))
      )
        report(key + " opacity changed");
  }
  return { lost, issues };
}

export function editorialWarnings(c: Card, languages: string[]) {
  const warnings: string[] = [];
  for (const lang of languages) {
    if (!c.answer[lang]?.trim()) warnings.push("Missing answer · " + lang);
    c.hints.forEach((h, i) => {
      if (!h[lang]?.trim())
        warnings.push("Missing hint " + (i + 1) + " · " + lang);
    });
    if (c.kind === "choice" || c.options.length > 0) {
      const right = c.options.filter((o) => o.correct);
      if (!right.length || (c.kind === "choice" && right.length !== 1))
        warnings.push("Check correct option count");
      for (const o of c.options) {
        const label = o.text[lang]?.trim().toLowerCase();
        if (!label) warnings.push("Missing answer label · " + lang);
        if (
          label &&
          c.options.some(
            (other) =>
              other !== o && other.text[lang]?.trim().toLowerCase() === label,
          )
        )
          warnings.push("Ambiguous answer label · " + lang);
      }
    }
  }
  return [...new Set(warnings)].map((problem) => ({ id: c.id, problem }));
}

export function categoryCounts(rows: { problem: string }[]) {
  const counts: Record<string, number> = {};
  for (const { problem } of rows) {
    const category = problem.split(" · ")[0].replace(/\d+/g, "#");
    counts[category] = (counts[category] ?? 0) + 1;
  }
  return counts;
}
