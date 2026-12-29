import { isA6 } from "./a6";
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
  let insert: PrintEntry | undefined;
  const counts = decks.map(({ id }) => {
    const cards = deckCards(project, id).filter(
      (c) => (!filter.size || filter.has(c.id)) && (!only || approved(c)),
    );
    for (const card of cards) {
      if (isA6(card, lang)) insert ??= { card, deck: id };
      else rows.push({ card, deck: id });
    }
    return { id, count: cards.length };
  });
  if (insert) rows.unshift(insert);
  return { rows, counts, hasInsert: !!insert };
}
