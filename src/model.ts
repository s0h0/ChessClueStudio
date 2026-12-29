import { bilingualIssues } from "./bilingual.ts";
import { defaultPalette } from "./annotations.ts";
import { normalizeLegacy } from "./legacyCopy.ts";
import { annotationProblems } from "./legacyChecks.ts";
import { mediaSlots } from "./legacyMedia.ts";
import { wording } from "./language.ts";
import { z } from "zod";
import Ajv from "ajv/dist/2020.js";
import { Chess } from "chess.js";
import type { Card as Old } from "./v1.ts";
const str = z.string(),
  id = str.min(1),
  local = z.record(str.regex(/^[a-zA-Z][\w-]{0,20}$/), str),
  level = z.int().min(0).max(5),
  color = str.regex(/^#[0-9a-f]{6}$/i),
  image = str.regex(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/);
export const roles = [
  "focus",
  "candidate",
  "legal",
  "threat",
  "defense",
  "correct",
  "incorrect",
  "solution",
  "neutral",
] as const;
const sq = str.regex(/^[a-h][1-8]$/);
const storyPlace = z.enum(["moat", "bridge", "gate"]).optional();
const board = z.strictObject({
  fen: str,
  kind: z.enum(["teaching", "playable"]),
  orientation: z.enum(["white", "black"]),
  coordinates: z.boolean(),
  inverted: z.boolean().optional(),
  // Show only a1–e5 of a teaching position. Keep full FEN coordinates.
  cutout: z.literal(5).optional(),
  label: z.enum(["A", "B"]).optional(),
  rule: str,
  counting: z.enum(["fields", "steps"]).optional(),
  marks: z.array(
    z.strictObject({
      token: z.enum(["star", "candy", "disc"]).optional(),
      letter: z.enum(["A", "B", "C"]).optional(),
      from: sq,
      to: sq.optional(),
      shape: z.enum(["arrow", "circle", "square", "bent"]),
      role: z.enum(roles),
      stage: z.int().min(0).max(4),
    }),
  ),
});
export type Board = z.infer<typeof board>;
export const kinds = [
  "choice",
  "diagram",
  "image",
  "multi",
  "knowledge",
  "creative",
  "rules",
  "action",
] as const;
export const effects = [
  "Double points",
  "Extra turn",
  "Gift a hint",
  "Challenge next player",
  "Together",
] as const;
export const reviews = [
  "Language",
  "Chess",
  "Teaching",
  "Sources",
  "Layout",
] as const;
const illustration = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("matching"),
    mode: z.enum(["names", "rules", "values", "footprints", "directions"]),
    items: z
      .array(
        z.strictObject({
          piece: str.regex(/^[KQRBNP]{1,2}$/),
          caption: local,
          scene: storyPlace,
        }),
      )
      .min(3)
      .max(5),
    // Index of the matching image for each printed choice A, B, …
    order: z.array(z.int().min(0).max(4)).min(3).max(5),
  }),
  z.strictObject({
    type: z.literal("pieces"),
    items: z
      .array(
        z.strictObject({
          piece: z.string().regex(/^[KQRBNPkqrbnp]$/),
          caption: local,
        }),
      )
      .min(1)
      .max(6),
  }),
  z.strictObject({
    type: z.literal("grid"),
    letters: local,
    marked: z.record(
      str.regex(/^[a-zA-Z][\w-]{0,20}$/),
      z.array(z.int().min(0).max(63)).max(64),
    ),
  }),
  z.strictObject({
    type: z.literal("tracks"),
    pieces: z.string().regex(/^[KQRBNP]{6}$/),
  }),
]);
export type Illustration = z.infer<typeof illustration>;
const learning = z.strictObject({
  family: id,
  variation: id,
  revision: z.int().positive(),
  activity: z.enum(["example", "practice", "checkpoint", "quiz"]),
  accepted: z.array(sq).min(1),
  response: z.enum(["one", "all"]),
  rule: z.enum([
    "coordinate",
    "direction",
    "identify",
    "capture",
    "fork",
    "check",
    "attack",
  ]),
  cue: id,
  provenance: id,
});
const card = z.strictObject({
  learning: learning.optional(),
  reviewFingerprint: str.optional(),
  id,
  kind: z.enum(kinds),
  module: str,
  objective: str,
  prerequisites: str,
  difficulty: level,
  stage: z.enum(["", "P1", "P2", "P3", "P4", "P5"]),
  editions: z.array(
    z.strictObject({
      deck: id,
      level,
      order: z.int().nonnegative().optional(),
      points: level.optional(),
      practiceStars: z.int().min(1).max(5).optional(),
    }),
  ),
  question: local,
  answer: local,
  explanation: local,
  hints: z.array(local),
  visible: z.int().min(0).max(3),
  options: z.array(
    z.strictObject({
      id,
      text: local,
      correct: z.boolean(),
      image: image.optional(),
      pieces: str.regex(/^[KQRBNP]{1,3}$/).optional(),
    }),
  ),
  front: z.array(board),
  back: z.array(board),
  scene: storyPlace,
  picture: image.optional(),
  visual: illustration.optional(),
  solutionVisual: illustration.optional(),
  reverse: image.optional(),
  source: str,
  asOf: str,
  move: str,
  action: z
    .strictObject({
      effect: z.enum(effects),
      trigger: str,
      target: str,
      duration: str,
      modes: str,
    })
    .optional(),
  checks: z.array(z.enum(reviews)),
  approved: z.boolean(),
  legacy: z.record(str, str).optional(),
  mapped: z.boolean(),
});
export type Card = z.infer<typeof card>;
export const themes = ["Modern", "Club", "Fantasy"] as const;
export const pieceStyles = [
  "classic",
  "solid",
  "facet",
  "pals",
  "royal",
] as const;
const appearance = z.strictObject({
  pieces: z.enum(pieceStyles),
  light: color,
  dark: color,
});
export type Appearance = z.infer<typeof appearance>;
export const originalLook: Appearance = {
  pieces: "solid",
  light: "#f1efe3",
  dark: "#92ada3",
};
const project = z.strictObject({
  schemaVersion: z.literal(2),
  languages: z.array(id.regex(/^[a-zA-Z][\w-]{0,20}$/)).min(1),
  cards: z.array(card),
  decks: z.array(z.strictObject({ id, name: id, color, target: str })).min(1),
  layout: z.strictObject({
    width: z.number().min(40).max(200),
    height: z.number().min(50).max(280),
    bleed: z.number().min(0).max(10),
    safe: z.number().min(2).max(15),
    font: z.number().min(2.4).max(6),
    theme: z.enum(themes),
    boardStyle: appearance.optional(),
    brand: color,
    palette: z.record(z.enum(roles), color),
    logo: image.optional(),
    mascot: image.optional(),
  }),
});
export type Project = z.infer<typeof project>;
// Source Text rows can explicitly be ungraded. Keep every other rating
// positive, in both the downloaded schema and the runtime validator.
export const schema = z.toJSONSchema(project, {
  override({ zodSchema, jsonSchema }) {
    if (zodSchema !== card) return;
    jsonSchema.if = {
      required: ["legacy"],
      properties: {
        kind: { const: "knowledge" },
        legacy: {
          required: ["QuestionType", "Difficulty"],
          properties: {
            QuestionType: { const: "Text" },
            Difficulty: { const: "0" },
          },
        },
      },
    };
    jsonSchema.else = {
      properties: {
        difficulty: { minimum: 1 },
        editions: {
          items: {
            properties: { level: { minimum: 1 }, points: { minimum: 1 } },
          },
        },
      },
    };
  },
});
const validate = new Ajv({ strict: false }).compile<Project>(schema);
export const uid = () => crypto.randomUUID().slice(0, 12);
export function empty(): Project {
  return {
    schemaVersion: 2,
    languages: ["en", "de"],
    cards: [],
    decks: [
      {
        id: "basics",
        name: "Foundations",
        color: "#006c60",
        target: "Beginner",
      },
    ],
    layout: {
      width: 63,
      height: 88,
      bleed: 3,
      safe: 4,
      font: 3.2,
      theme: "Modern",
      brand: "#673eb4",
      palette: { ...defaultPalette },
    },
  };
}
export function scene(fen = "8/8/8/8/8/8/8/8 w - - 0 1"): Board {
  return {
    fen,
    kind: "teaching",
    orientation: "white",
    coordinates: true,
    rule: "Identify pieces or squares only",
    marks: [],
  };
}
export function newEdition(
  deck: string,
  kind: Card["kind"],
  objective = "",
): Card["editions"][number] {
  const base = { deck, level: 1 };
  if (kind === "action" || kind === "rules") return base;
  return {
    ...base,
    points: 1,
    ...(deck.startsWith("mini-") && objective !== "Abschluss"
      ? { practiceStars: 1 }
      : {}),
  };
}

export function create(kind: Card["kind"], deck = "basics"): Card {
  const action = kind === "action";
  return {
    id: uid(),
    kind,
    module: kind === "knowledge" ? "Knowledge" : "M01",
    objective: "",
    prerequisites: "",
    difficulty: 1,
    stage: "",
    editions: [newEdition(deck, kind)],
    question: {},
    answer: {},
    explanation: {},
    hints: [],
    visible: 0,
    options: [],
    front:
      kind === "diagram"
        ? [scene()]
        : kind === "multi"
          ? [scene(), scene()]
          : [],
    back: [],
    source: "",
    asOf: "",
    move: "",
    checks: [],
    approved: false,
    mapped: true,
    ...(action
      ? {
          action: {
            effect: effects[0],
            trigger: "On draw",
            target: "Self",
            duration: "Next success",
            modes: "Family",
          },
        }
      : {}),
  };
}
function upgrade(cards: Old[]) {
  const p = empty();
  p.decks = [];
  for (const o of cards) {
    if (o.schemaVersion !== 1) throw Error("Unknown schema version");
    if (!p.decks.some((d) => d.id === o.deckId))
      p.decks.push({
        id: o.deckId,
        name: o.deckId,
        color: "#006c60",
        target: "",
      });
    const convert = (b?: Old["questionBoard"]): Board[] =>
      b
        ? [
            {
              ...scene(b.fen),
              orientation: b.orientation,
              kind: b.kind,
              marks: [
                ...b.arrows.map((a) => ({
                  ...a,
                  shape: "arrow" as const,
                  stage: 0,
                })),
                ...b.highlights.map((a) => ({
                  from: a.square,
                  role: a.role,
                  shape: "square" as const,
                  stage: 0,
                })),
              ],
            },
          ]
        : [];
    p.cards.push({
      ...create(o.options ? "choice" : "diagram"),
      id: o.id,
      module: o.moduleIds.join(","),
      objective: o.objectiveId,
      difficulty: o.difficulty,
      stage: o.instructionalStage,
      question: o.question,
      answer: o.answer,
      explanation: o.explanation,
      hints: o.hints,
      options: o.options ?? [],
      front: convert(o.questionBoard),
      back: convert(o.solutionBoard),
      editions: [
        { deck: o.deckId, points: o.rewardPoints, level: o.deckDifficulty },
      ],
      legacy: { v1: JSON.stringify(o) },
      mapped: false,
    });
  }
  return p;
}
export function parse(input: unknown): Project {
  const p = Array.isArray(input) ? upgrade(input) : input;
  if (!validate(p))
    throw Error(
      "Invalid project " +
        validate.errors?.[0]?.instancePath +
        " " +
        validate.errors?.[0]?.message,
    );
  const unique = (ids: string[]) => new Set(ids).size === ids.length;
  if (
    !unique(p.cards.map((c) => c.id)) ||
    !unique(p.decks.map((d) => d.id)) ||
    !unique(p.languages)
  )
    throw Error("Duplicate identifiers");
  for (const c of p.cards) {
    if (
      !unique(c.options.map((o) => o.id)) ||
      !unique(c.editions.map((e) => e.deck)) ||
      c.editions.some(
        (e) =>
          !p.decks.some((d) => d.id === e.deck) ||
          (c.kind === "action" || c.kind === "rules") !==
            (e.points === undefined),
      ) ||
      !!c.action !== (c.kind === "action")
    )
      throw Error("Invalid membership, option IDs or action scoring");
  }
  return { ...p, cards: p.cards.map(normalizeLegacy) };
}
export function squares(fen: string) {
  const rows = fen.trim().split(/\s/)[0].split("/");
  const expanded = rows.map((row) =>
    row.replace(/[1-8]/g, (x) => ".".repeat(+x)),
  );
  if (
    rows.length !== 8 ||
    rows.some((r) => /[^prnbqk1-8]|\d\d/i.test(r)) ||
    expanded.some((r) => r.length !== 8)
  )
    return null;
  return expanded.join("");
}
export function issues(c: Card, p: Project) {
  const errors = new Set<string>();
  const fail = (msg: string) => errors.add(msg);
  if (p.languages.includes("de") && p.languages.includes("en"))
    bilingualIssues(c).forEach(fail);
  if (!c.mapped) {
    const details = c.legacy ? annotationProblems(c.legacy) : [];
    if (details.length) details.forEach(fail);
    else fail("Review source mapping, markup and assets");
  }
  for (const slot of mediaSlots(c))
    if (!slot.value) fail("Missing " + slot.field + " · " + slot.name);
  if (!c.editions.length) fail("Choose a deck");
  if (
    c.difficulty === 0 ||
    c.editions.some((e) => e.level === 0 || e.points === 0)
  )
    fail("Review unrated difficulty and zero points before approval");
  if (!c.action && (!c.objective.trim() || !c.module.trim()))
    fail("Specify module and objective");
  if (c.action && Object.values(c.action).some((v) => !v.trim()))
    fail("Complete action rules");
  if (c.kind === "knowledge" && !/^https?:\/\/[^\s.]+\.\S+/.test(c.source))
    fail("Add a verifiable source URL");
  if (
    c.kind === "rules" &&
    (c.editions.some((e) => e.points !== undefined) ||
      c.options.length ||
      c.move ||
      c.learning)
  )
    fail("Rules cards cannot score or require a response");
  if (
    c.editions.some(
      (e) =>
        e.practiceStars !== undefined &&
        (e.points !== 1 || (c.kind === "creative" && e.practiceStars !== 1)),
    )
  )
    fail("Separate practice stars require one game point");
  if (c.kind === "creative") {
    if (c.editions.some((e) => e.points !== 1))
      fail("Creative cards award one point");
    if (
      Object.values(c.answer).some((a) => a.trim()) ||
      c.options.length ||
      c.move ||
      c.learning ||
      c.back.length ||
      c.solutionVisual
    )
      fail("Creative cards have no correct answer");
    if (!c.reverse) fail("Add an example image on the back");
  }
  if (c.kind === "image" && !c.picture && !c.visual)
    fail("Attach a front image");
  if (
    (c.kind === "diagram" && !c.front.length) ||
    (c.kind === "multi" && c.front.length < 2)
  )
    fail("Missing diagrams");
  if (
    (c.kind === "choice" || c.options.length) &&
    (c.options.length < 2 ||
      !c.options.some((o) => o.correct) ||
      c.options.every((o) => o.correct))
  )
    fail("Provide correct and incorrect choices");
  if ((c.visual && c.picture) || (c.solutionVisual && c.reverse))
    fail("Choose either vector artwork or an image on each side");
  if (
    c.visual?.type === "grid" &&
    Object.values(c.visual.marked).some((a) => a.length)
  )
    fail("Answer marks on front grid");
  for (const visual of [c.visual, c.solutionVisual]) {
    if (visual?.type === "grid")
      for (const lang of p.languages) {
        if (!/^[A-ZÄÖÜ]{64}$/u.test(visual.letters[lang] ?? ""))
          fail("Expected 64 uppercase letters in " + lang);
      }
  }
  if (c.solutionVisual?.type === "matching")
    fail("Matching keys are generated from the question");
  if (c.visual?.type === "matching") {
    const { items, order, mode } = c.visual;
    if (
      c.kind !== "image" ||
      c.reverse ||
      c.solutionVisual ||
      c.options.length ||
      c.front.length ||
      c.back.length
    )
      fail("Matching needs one shared illustration");
    if (
      items.length !== order.length ||
      new Set(order).size !== items.length ||
      order.some((i) => i >= items.length)
    )
      fail("Match every item exactly once");
    const diagrams = mode === "footprints" || mode === "directions";
    if (
      diagrams &&
      (items.length !== 3 ||
        items.some(
          (i) =>
            !(mode === "directions" ? /^[RBQ]$/ : /^[QRBNK]$/).test(i.piece),
        ))
    )
      fail("Expected three different movement diagrams");
    if (
      new Set(items.map((i) => i.piece)).size !== items.length ||
      (mode !== "values" && items.some((i) => i.piece.length > 1))
    )
      fail("Ambiguous matching pieces");
    const key = items
      .map((_, i) => String(i + 1) + String.fromCharCode(65 + order.indexOf(i)))
      .join(", ");
    for (const l of p.languages) {
      if (!c.answer[l]?.includes("[correct|" + key + "]"))
        fail("Matching key differs from the solved pairs in " + l);
      const labels = items.map((i) => i.caption[l]?.trim().toLowerCase());
      if (labels.some((s) => !s) || new Set(labels).size !== items.length)
        fail("Use distinct choices in " + l);
    }
  }
  if (c.options.some((o) => o.pieces && o.image))
    fail("Choose either piece symbols or an option image");
  if (c.visible > c.hints.length) fail("Missing visible hints");
  for (const l of p.languages) {
    const fields = [
      c.question,
      ...(c.kind === "creative" ? [] : [c.answer]),
      ...(c.action || (c.legacy?.QuestionType && !c.explanation[l])
        ? []
        : [c.explanation]),
      ...[c.visual, c.solutionVisual].flatMap((v) =>
        v?.type === "pieces" || v?.type === "matching"
          ? v.items.map((item) => item.caption)
          : [],
      ),
      ...c.hints,
      ...c.options.map((o) => o.text),
    ];
    for (const field of fields) {
      const warning = wording(l, field[l] || "");
      if (warning) fail(warning);
    }
    if (fields.some((t) => !t[l]?.trim())) fail("Missing text in " + l);
    if (
      new Set(c.options.map((o) => o.text[l]?.trim().toLowerCase())).size !==
      c.options.length
    )
      fail("Duplicate options in " + l);
    if (
      [
        c.question,
        ...c.hints.slice(0, c.visible),
        ...c.options.map((o) => o.text),
      ].some((t) => /\[(correct|solution|incorrect)\|/.test(t[l]))
    )
      fail("Answer style on front");
    for (const t of fields)
      if (
        /[[\]]/.test(
          (t[l] || "").replace(/\[([a-z]+)\|[^\[\]]+\]/g, (m, r) =>
            roles.includes(r) ? "" : m,
          ),
        )
      )
        fail("Invalid role span in " + l);
  }
  for (const b of [...c.front, ...c.back]) {
    const cells = squares(b.fen);
    if (!cells) fail("Invalid board placement");
    if (b.cutout) {
      if (b.kind !== "teaching" || b.coordinates)
        fail("Use a teaching board without coordinates for a cutout");
      if (
        cells &&
        [...cells].some((p, i) => p !== "." && (i % 8 >= 5 || i < 24))
      )
        fail("Piece outside teaching cutout");
      if (
        b.marks.some(
          (m) =>
            !/^[a-e][1-5]$/.test(m.from) ||
            (m.to && !/^[a-e][1-5]$/.test(m.to)),
        )
      )
        fail("Annotation outside teaching cutout");
    }
    if (b.kind === "playable" && b.fen.trim().split(/\s+/).length !== 6)
      fail("Playable FEN needs all six fields");
    if (b.kind === "playable")
      try {
        const game = new Chess(b.fen);
        if (
          game.isAttacked(
            game.findPiece({
              type: "k",
              color: game.turn() === "w" ? "b" : "w",
            })[0],
            game.turn(),
          )
        )
          fail("Inactive king in check");
        if (c.move && b === c.front[0]) {
          const move = game.move(c.move);
          const arrows =
            c.back[0]?.marks.filter((m) => m.role === "solution" && m.to) ?? [];
          if (
            arrows.length &&
            !arrows.some(
              (m) =>
                m.from === move.from &&
                m.to === move.to &&
                (move.piece !== "n" || m.shape === "bent"),
            )
          )
            fail("Solution arrow must show the recorded move");
        }
      } catch {
        fail("Illegal position or solution move");
      }
    else if (!b.rule.trim()) fail("Specify teaching rule");
    if (
      b.inverted &&
      (b.kind !== "teaching" ||
        b.coordinates ||
        !b.fen.startsWith("8/8/8/8/8/8/8/8 "))
    )
      fail(
        "Reversed colours require an empty teaching board without coordinates",
      );
    const seen = new Set<string>();
    for (const m of b.marks) {
      if (
        m.token &&
        (m.shape !== "square" ||
          b.kind !== "teaching" ||
          cells?.[(8 - Number(m.from[1])) * 8 + m.from.charCodeAt(0) - 97] !==
            ".")
      )
        fail("Use tokens on empty teaching squares");
      const key = [m.from, m.to, m.shape, m.stage].join(":");
      if (seen.has(key)) fail("Duplicate annotation");
      seen.add(key);
      if (
        m.shape === "bent" &&
        m.to &&
        Math.abs(
          (m.from.charCodeAt(0) - m.to.charCodeAt(0)) * (+m.from[1] - +m.to[1]),
        ) !== 2
      )
        fail("Bent arrows need a knight jump");

      if (["circle", "square"].includes(m.shape) && m.to)
        fail("Unexpected annotation endpoint");
      if (["arrow", "bent"].includes(m.shape) && (!m.to || m.to === m.from))
        fail("Invalid arrow");
      if (c.front.includes(b) && m.stage > c.visible)
        fail(
          "Move hidden annotations to the solution board or show the corresponding hint",
        );
      if (
        c.front.includes(b) &&
        m.stage <= c.visible &&
        ["correct", "incorrect", "solution"].includes(m.role)
      )
        fail("Solution visible on front");
    }
  }
  if (c.move && c.front[0]?.kind !== "playable")
    fail("Solution move needs playable front");
  return [...errors];
}
