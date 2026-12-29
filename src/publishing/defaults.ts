import designs from "../../design/kdp/cover-design.json" with { type: "json" };
import costs from "../../docs/kdp.json" with { type: "json" };
import type { BookPublication, Metadata } from "./model";

type Edition = Pick<BookPublication, "plan" | "language">;
type Key = keyof Metadata;

// Unresolved facts stay out of artwork and listing data.
export const prompts: Partial<Record<Key, string>> = {
  author: "Pending · primary author",
  contributorsAndRoles: "Optional · names and roles",
  series: "Optional · series name",
  volume: "Optional · volume number",
  edition: "Optional · edition number",
  isbn: "Pending · assigned ISBN only",
  imprint: "Pending · registered imprint",
  publicationDate: "Optional · publication date",
  release: "Pending · release schedule",
  categories: "Pending · choose in marketplace",
  readingAge: "Optional · verified age range",
  rights: "Pending · confirm publishing rights",
  territories: "Pending · licensed territories",
};

export function defaults({ plan, language }: Edition): Metadata {
  const de = language === "de",
    quiz = plan === "Q1";
  const offer = (
    quiz ? costs.Quizkartenheft : costs.Arbeitsblättermappe
  )?.varianten.find((v) => v.id === plan);
  const design = de
    ? designs.editions.find((item) => item.preset === plan)
    : undefined;
  const title =
    design?.title ??
    (quiz ? "ChessClue Chess Quiz" : "ChessClue Chess Workbook");
  const subtitle =
    design?.subtitle ??
    (quiz
      ? "Chess puzzles for families and youth groups"
      : "Chess exercises for schools and clubs");
  const backDescription =
    design?.backDescription ??
    (quiz
      ? "Cover the right page. Try the puzzle on the left and write down your answer. Then uncover the solution and compare your ideas."
      : "Choose an exercise from the index. Write down your answers and discuss how you reached them. Check your reasoning against the solutions in the second section.");
  const learningOutcomes =
    design?.features.map(([, text]) => text).join(" ") ??
    "Explain your answer and decide what to try differently next time.";
  return {
    title,
    subtitle,
    author: "",
    contributorsAndRoles: "",
    series: "",
    volume: "",
    edition: "",
    isbnMode: "pending",
    isbn: "",
    imprint: "",
    publicationDate: "",
    release: "",
    description: [subtitle, backDescription, learningOutcomes].join("\n\n"),
    keywords: quiz
      ? de
        ? "Schachrätsel\nFamilienspiel\nJugendschach\nDenksport"
        : "chess puzzles\nfamily activities\nyouth chess\nbrain teasers"
      : de
        ? "Schachtraining\nSchulschach\nVereinstraining\nSchachunterricht"
        : "chess practice\nschool chess\nchess club activities\nchess teaching",
    categories: "",
    readingAge: "",
    audience:
      design?.audience ??
      (quiz ? "Families and youth groups" : "Schools and chess clubs"),
    marketplace: offer?.markt ?? "",
    rights: "",
    territories: "",
    distribution: de ? "Amazon-Direktvertrieb" : "Direct sales on Amazon",
    currency: offer?.waehrung ?? "",
    listPrice: offer ? (offer.preisCent / 100).toFixed(2) : "",
    priceBasis: de
      ? "KDP-Listenpreis vor Umsatzsteuer"
      : "KDP list price excluding VAT",
    aiText: "pending",
    aiImages: "pending",
    aiTranslation: "pending",
    lowContent: "pending",
    assetProvenance: de
      ? "Umschlag und Satz von ChessClue Studio. Schriften von DejaVu Sans."
      : "Cover and layout by ChessClue Studio. DejaVu Sans fonts.",
    frontCaption:
      design?.tagline ??
      (quiz ? "Solve first, then reveal" : "With space for your answers"),
    backDescription,
    learningOutcomes,
  };
}

function checkEstimate(
  metadata: Metadata,
  automatic: Set<Key>,
  template: Metadata,
) {
  if (
    automatic.has("listPrice") &&
    (metadata.marketplace !== template.marketplace ||
      metadata.currency !== template.currency ||
      metadata.priceBasis !== template.priceBasis)
  ) {
    metadata.listPrice = "";
    automatic.delete("listPrice");
  }
}
export function editMetadata(book: BookPublication, key: Key, value: string) {
  const metadata = { ...book.metadata, [key]: value };
  const automatic = new Set(book.automatic);
  automatic.delete(key);
  checkEstimate(metadata, automatic, defaults(book));
  return { metadata, automatic: [...automatic] };
}
export function prefill(
  book: BookPublication,
  edition: Edition,
  fillEmpty = false,
) {
  const template = defaults(edition);
  const metadata = { ...book.metadata };
  const automatic = new Set(book.automatic);
  for (const key of Object.keys(template) as Key[]) {
    if (fillEmpty && !metadata[key].trim() && template[key]) automatic.add(key);
    if (automatic.has(key)) Object.assign(metadata, { [key]: template[key] });
  }
  checkEstimate(metadata, automatic, template);
  return {
    ...edition,
    metadata,
    suggestionsAccepted: false,
    automatic: [...automatic],
  };
}
