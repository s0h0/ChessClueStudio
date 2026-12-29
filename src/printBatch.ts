import { insertKind, type Insert } from "./a6";
import { reviews, type Card, type Project } from "./model";
import { deckCards } from "./order";

export type PrintEntry = { card: Card; deck: string };

export function approved(c: Card) {
  return c.approved && reviews.every((r) => c.checks.includes(r));
}

// An edition owns its points, order and deck caption. Only the fixed A6
// artwork is interchangeable across different card IDs.
export function printBatch(
  project: Project,
  ids: string[],
  lang: string,
  selected: string[],
  only: boolean,
) {
  const decks = project.decks.filter((d) => ids.includes(d.id));
  const filter = new Set(selected);
  const rows: PrintEntry[] = [];
  const shared = new Map<Insert, PrintEntry>();
  const counts = decks.map(({ id }) => {
    const cards = deckCards(project, id).filter(
      (c) => (!filter.size || filter.has(c.id)) && (!only || approved(c)),
    );
    for (const card of cards) {
      const kind = insertKind(card, lang);
      if (!kind) rows.push({ card, deck: id });
      else if (!shared.has(kind)) shared.set(kind, { card, deck: id });
    }
    return { id, count: cards.length };
  });
  // A filtered earlier deck can supply the story before a later rules card.
  for (const kind of ["story", "rules"] as const) {
    const insert = shared.get(kind);
    if (insert) rows.unshift(insert);
  }
  return { rows, counts, insertCount: shared.size };
}
