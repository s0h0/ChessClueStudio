import type { Card } from "../model";
import type { BookPublication } from "./model";
import { geometry } from "./kdp";
export type Page = {
  kind:
    | "title"
    | "guide"
    | "legend"
    | "register"
    | "question"
    | "solution"
    | "index"
    | "notes"
    | "blank";
  items: number[];
  physical: number;
  display?: number;
};
export function paginate(b: BookPublication, cards: Card[]) {
  const pages: Page[] = [],
    refs = cards.map((c) => ({ id: c.id, question: 0, solution: 0 }));
  function add(kind: Page["kind"], items: number[] = []) {
    const physical = pages.length + 1;
    pages.push({
      kind,
      items,
      physical,
      display: kind === "title" || kind === "blank" ? undefined : physical,
    });
    if (kind === "question" || kind === "solution")
      for (const i of items) refs[i][kind] = physical;
  }
  add("title");
  add("guide");
  add("legend");
  const quiz = b.plan === "Q1";
  if (!quiz) {
    for (let i = 0; i < 4; i++) add("register");
    add(
      "index",
      cards.slice(0, 84).map((_, i) => i),
    );
  }
  cards.forEach((_, i) => {
    add("question", [i]);
    if (quiz) add("solution", [i]);
  });
  if (!quiz) {
    let group: number[] = [];
    function flush() {
      if (group.length) add("solution", group);
      group = [];
    }
    cards.forEach((c, i) => {
      const complex =
        c.back.length ||
        c.options.length ||
        c.hints.length ||
        c.learning ||
        /[\n\r\[]/.test(c.answer[b.language] + c.explanation[b.language]) ||
        ((c.answer[b.language] || "") + (c.explanation[b.language] || ""))
          .length > 180;
      if (complex) {
        flush();
        add("solution", [i]);
      } else {
        group.push(i);
        if (group.length === 3) flush();
      }
    });
    flush();
  }
  const capacity = quiz ? 48 : 84;
  for (let i = quiz ? 0 : 84; i < cards.length; i += capacity)
    add(
      "index",
      cards.slice(i, i + capacity).map((_, j) => i + j),
    );
  while (pages.length < 24) add("notes");
  if (pages.length % 2) add("blank");
  if (
    refs.some(
      (r, i) =>
        !pages[r.question - 1]?.items.includes(i) ||
        !pages[r.solution - 1]?.items.includes(i),
    )
  )
    throw Error("Broken references");
  return { pages, refs, g: geometry(b, pages.length) };
}
export type Plan = ReturnType<typeof paginate>;
