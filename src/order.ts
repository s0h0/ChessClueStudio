import type { Card, Project } from "./model.ts";
export function deckCards(p: Project, id: string) {
  const rank = (c: Card) =>
    c.editions.find((e) => e.deck === id)?.order ?? Number.MAX_SAFE_INTEGER;
  const ordered = p.cards
    .filter((c) => c.editions.some((e) => e.deck === id))
    .sort((a, b) => rank(a) - rank(b));
  if (!id.startsWith("mini-")) return ordered;
  // The rules are an insert, so only playing cards determine the midpoint.
  const rules = ordered.filter((c) => c.kind === "rules");
  const creative = ordered.filter((c) => c.kind === "creative");
  const play = ordered.filter(
    (c) => c.kind !== "rules" && c.kind !== "creative",
  );
  play.splice(Math.floor(play.length / 2), 0, ...creative);
  return [...rules, ...play];
}
// Keep other decks in their catalogue slots while stepping through Foundations.
export function studyCards(p: Project) {
  const ordered = deckCards(p, "basics").filter(
    (x) => x.editions[0]?.deck === "basics",
  );
  let next = 0;
  return p.cards.map((c) =>
    c.editions[0]?.deck === "basics" ? ordered[next++] : c,
  );
}

// A deck edit can move other cards even when their own text is unchanged.
export function reopenRenumbered(before: Project, after: Project) {
  const prior = deckCards(before, "basics");
  deckCards(after, "basics").forEach((card, i) => {
    if (prior[i]?.id !== card.id) {
      card.approved = false;
      card.checks = card.checks.filter((r) => r !== "Layout");
    }
  });
}
