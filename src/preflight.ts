import type { PrintEntry } from "./printBatch";
import { face } from "./layout";
import { issues, type Project } from "./model";

export function sheetSize(p: Project) {
  const { width, height, bleed } = p.layout;
  const cols = Math.floor(200 / (width + 2 * bleed + 4)),
    rows = Math.floor(287 / (height + 2 * bleed + 4));
  return { cols, rows, count: cols * rows };
}

export async function inspectBatch(
  p: Project,
  cards: PrintEntry[],
  lang: string,
  mode: string,
) {
  await Promise.all(
    ["Studio", "StudioTitle"].map((name) =>
      document.fonts.load("14px " + name),
    ),
  );
  const errors: { card: string; problem: string }[] = [];
  const add = (card: string, problem: string) => errors.push({ card, problem });
  if (!cards.length) add("Batch", "No matching cards");
  if (mode === "A4 duplex" && !sheetSize(p).count)
    add("Batch", "Card too large for A4");
  const paired = p.languages.includes("en") && p.languages.includes("de");
  const languages = paired ? new Set([lang, "de", "en"]) : [lang];
  const decoded = new Map<string, boolean>();
  const combined = new Set(cards.map((row) => row.deck)).size > 1;
  const names = new Map(p.decks.map((d) => [d.id, d.name]));
  for (const { card: c, deck } of cards) {
    const issue = (problem: string) =>
      add(
        c.id,
        combined
          ? problem + " · " + (names.get(deck) ?? deck) + " [" + deck + "]"
          : problem,
      );
    const artwork = [c.picture, c.reverse, ...c.options.map((o) => o.image)];
    for (const [i, src] of artwork.entries()) {
      if (!src) continue;
      if (!decoded.has(src)) {
        const img = new Image();
        img.src = src;
        decoded.set(
          src,
          await img.decode().then(
            () => true,
            () => false,
          ),
        );
      }
      if (!decoded.get(src))
        issue(
          "Unreadable image · " + (["front", "back"][i] ?? "choice " + (i - 1)),
        );
    }
    for (const problem of issues(c, p)) issue(problem);
    if (!c.editions.some((e) => e.deck === deck)) {
      issue("Missing edition");
      continue;
    }
    for (const language of languages)
      for (const back of [false, true]) {
        const side = back ? "back" : "front";
        try {
          if (face(c, p, language, deck, back).overflow)
            issue("Overflow · " + language + " · " + side);
        } catch {
          issue("Cannot render " + side + " in " + language);
        }
      }
  }
  return errors;
}
