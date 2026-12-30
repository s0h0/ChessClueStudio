import { defaults } from "./defaults";
import { z } from "zod";
import type { Project } from "../model";
import { hash } from "../quality/audit";

const field = z.string().max(8000);
const declaration = z.enum(["pending", "yes", "no"]);
export const listing = z.strictObject({
  title: field,
  subtitle: field,
  author: field,
  contributorsAndRoles: field,
  series: field,
  volume: field,
  edition: field,
  isbnMode: z.enum(["pending", "own", "kdp-free"]),
  isbn: field,
  imprint: field,
  publicationDate: field,
  release: field,
  description: field,
  keywords: field,
  categories: field,
  readingAge: field,
  audience: field,
  marketplace: field,
  rights: field,
  territories: field,
  distribution: field,
  currency: field,
  listPrice: field,
  priceBasis: field,
  aiText: declaration,
  aiImages: declaration,
  aiTranslation: declaration,
  lowContent: declaration,
  assetProvenance: field,
  frontCaption: field,
  backDescription: field,
  learningOutcomes: field,
});
const digest = z.string().regex(/^[a-f0-9]{64}$/);
export const publication = z.strictObject({
  version: z.literal(1),
  id: z.uuid(),
  source: digest,
  selection: z.array(z.strictObject({ id: z.string().min(1), digest })),
  language: z.enum(["en", "de"]),
  plan: z.enum(["Q1", "A1"]),
  // Optional fields keep saved v1 editions at their original geometry/order.
  quizTrim: z.enum(["5x8", "5.5x8.5", "6x9"]).optional(),
  quizLayout: z.enum(["turn", "facing"]).optional(),
  binding: z.literal("paperback"),
  direction: z.literal("ltr"),
  ink: z.enum(["black", "standard-color", "premium-color"]),
  paper: z.literal("white"),
  bleed: z.boolean(),
  finish: z.enum(["matte", "glossy"]),
  spine: z.enum(["off", "title", "title and author"]),
  artwork: z.literal("ChessClue vector v1"),
  metadata: listing,
  suggestionsAccepted: z.boolean().optional(),
  automatic: z.array(listing.keyof()).optional(),
});
export type BookPublication = z.infer<typeof publication>;
export type Metadata = BookPublication["metadata"];
export function newBook(p: Project) {
  const language = p.languages[0] === "de" ? "de" : "en";
  const metadata = defaults({
    language,
    plan: "Q1",
    ink: "premium-color",
    quizTrim: "5x8",
    quizLayout: "turn",
  });
  return publication.parse({
    version: 1,
    id: crypto.randomUUID(),
    source: hash(p),
    selection: [],
    language,
    plan: "Q1",
    quizTrim: "5x8",
    quizLayout: "turn",
    binding: "paperback",
    direction: "ltr",
    ink: "premium-color",
    paper: "white",
    bleed: false,
    finish: "matte",
    spine: "off",
    artwork: "ChessClue vector v1",
    metadata,
    automatic: listing
      .keyof()
      .options.filter((k) => metadata[k] && metadata[k] !== "pending"),
  });
}
export function reconcile(b: BookPublication, p: Project) {
  const map = new Map(p.cards.map((c) => [c.id, c]));
  if (map.size !== p.cards.length) throw Error("Duplicate source IDs");
  if (!b.selection.length) throw Error("Select at least one exercise");
  if (new Set(b.selection.map((s) => s.id)).size !== b.selection.length)
    throw Error("Duplicate selection");
  const changes = b.selection.flatMap((s) =>
    !map.has(s.id)
      ? ["Missing " + s.id]
      : hash(map.get(s.id)) !== s.digest
        ? ["Changed " + s.id]
        : [],
  );
  if (b.source !== hash(p) || changes.length)
    throw Error(
      ["Source mismatch. Review selection before rebinding.", ...changes].join(
        " ",
      ),
    );
  return b.selection.map((s) => map.get(s.id)!);
}
export function isbnValid(input: string) {
  const code = input.replace(/[- ]/g, "");
  return (
    /^97[89]\d{10}$/.test(code) &&
    [...code].reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0) %
      10 ===
      0
  );
}
export const required = [
  "title",
  "author",
  "description",
  "audience",
  "marketplace",
  "rights",
  "territories",
  "distribution",
  "currency",
  "listPrice",
  "priceBasis",
  "assetProvenance",
  "backDescription",
  "learningOutcomes",
] as const;
export function metadataIssues(m: Metadata) {
  const errors: string[] = required
    .filter((k) => !m[k].trim())
    .map((k) => "Complete " + k);
  for (const key of [
    "isbnMode",
    "aiText",
    "aiImages",
    "aiTranslation",
    "lowContent",
  ] as const)
    if (m[key] === "pending") errors.push("Decide " + key);
  if (m.title.length + m.subtitle.length >= 200)
    errors.push("Shorten title and subtitle to under 200 characters");
  if (m.description.length > 4000)
    errors.push("Shorten description to 4000 characters");
  if (
    m.keywords.split("\n").filter(Boolean).length > 7 ||
    m.categories.split("\n").filter(Boolean).length > 3
  )
    errors.push("Use up to seven keywords and three category paths");
  if (m.isbnMode === "own" && !m.imprint.trim())
    errors.push("Supply registered imprint");
  if (m.isbnMode === "kdp-free" && m.lowContent === "yes")
    errors.push("Low-content books cannot use a free ISBN");
  if (m.isbnMode === "pending" && m.isbn) errors.push("Choose ISBN mode");
  if ((m.isbnMode === "own" || m.isbn) && !isbnValid(m.isbn))
    errors.push("Correct ISBN-13");
  if (m.currency && !/^[A-Z]{3}$/.test(m.currency))
    errors.push("Use three-letter currency");
  if (
    m.listPrice &&
    (!/^\d+(\.\d{1,2})?$/.test(m.listPrice) ||
      !(Number(m.listPrice) > 0 && Number.isFinite(Number(m.listPrice))))
  )
    errors.push("Enter positive decimal price");
  return errors;
}
