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
