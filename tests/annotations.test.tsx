import { execFileSync } from "node:child_process";
import { Diagram } from "../src/board";
import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  originalOpacity,
  legend,
  displayedMarks,
  legacyRole,
  pieceOpacity,
} from "../src/annotations";
import {
  categoryCounts,
  inventory,
  compareAnnotations,
  editorialWarnings,
} from "../src/annotationAudit";
import { roles, parse } from "../src/model";
import { diagrams, mateProject } from "../src/learning/decks";
import { academy } from "../src/learning/catalogue";
import { pool } from "../src/pool/catalogue";
import { publicSamples, quiz } from "../src/quality/content";
import { splitCopy } from "../src/legacyCopy";
import { CardText } from "../src/pool/CardText";
import { annotationProblems } from "../src/legacyChecks";
import { readFileSync } from "node:fs";

it("matches every role to the guide and preserves every public scene", () => {
  const guide = readFileSync("docs/COLOR_AND_HINT_CONCEPT.md", "utf8");
  expect(Object.keys(legend)).toEqual(roles);
  for (const role of roles) {
    const spec = legend[role];
    expect(guide).toContain(
      [role, spec.meaning, spec.color, spec.cue, spec.migration].join(" | "),
    );
  }
  for (const p of [academy, quiz, publicSamples, diagrams(), mateProject()]) {
    const initial = inventory(p.cards);
    expect(initial.unknown).toEqual([]);
    expect(inventory(parse(p).cards)).toEqual(initial);
  }
  const all = inventory(pool.map((e) => e.card));
  expect(all.unknown).toEqual([]);
  expect(all.cards).toBe(550);
});
it("withholds even incorrectly staged solution marks", () => {
  const b = diagrams().cards[0].front[0];
  for (const role of ["correct", "incorrect", "solution"] as const) {
    const board = {
      ...b,
      marks: [{ from: "d5", shape: "square" as const, stage: 0, role }],
    };
    for (let stage = 0; stage < 4; stage++)
      expect(displayedMarks(board, stage)).toEqual([]);
    expect(displayedMarks(board, 4)).toHaveLength(1);
  }
});
it("normalizes imported markers exactly once in both languages and keeps the original source", () => {
  const p = structuredClone(publicSamples);
  const c = p.cards[0];
  c.legacy = { QuestionText: "source" };
  c.hints = [];
  c.visible = 0;
  c.question = {
    en: "Who moves? ##T Look. ##xT",
    de: "Wer zieht? ##T Schau. ##xT",
  };
  c.answer = { en: "##CWhite##E moves.", de: "##CWeiß##E zieht." };
  const before = inventory(p.cards);
  const normalized = parse(p);
  const d = normalized.cards[0];
  expect(d.hints).toEqual([{ en: "Look.", de: "Schau." }]);
  expect(d.question.en).toBe("Who moves?");
  expect(d.answer.en).toBe("[solution|White] moves.");
  expect(d.legacy).toEqual(c.legacy);
  expect(c.question.en).toContain("##T");
  expect(d.approved).toBe(false);
  expect(inventory(normalized.cards)).toEqual(before);
  expect(parse(JSON.parse(JSON.stringify(normalized)))).toEqual(normalized);
});
it("recognizes legacy styles, flags unknown colors and keeps piece opacity", () => {
  expect(legacyRole("BLUEDARK")).toBe("focus");
  expect(legacyRole("indianre")).toBe("threat");
  expect(legacyRole("coral")).toBe("neutral");
  expect(pieceOpacity("c5,p,opacity,0.2")).toEqual({ c5: 0.2 });
  expect(
    annotationProblems({
      QuestionFEN: "8/8/8/2p5/8/8/8/8",
      QuestionFenStyle: "c5,p,opacity,0.2",
    }),
  ).toEqual([]);
  expect(
    annotationProblems({
      QuestionFEN: "8/8/8/8/8/8/8/8",
      QuestionArrow: "a1,a2,unknown",
    }),
  ).not.toEqual([]);
});
it("renders one contiguous answer phrase and does not infer a color from a question", () => {
  const s =
    "Who starts a game of chess with the first move?  ##T Think about the two colors of the chess pieces. ##xT";
  expect(splitCopy(s)).toEqual({
    question: "Who starts a game of chess with the first move?",
    hints: ["Think about the two colors of the chess pieces."],
  });
  expect(renderToStaticMarkup(<CardText text={s} />)).not.toMatch(
    /##|right|Think/,
  );
  const marked = renderToStaticMarkup(
    <CardText text="white king or white kingside?" answers={["white king"]} />,
  );
  expect(marked).toBe(
    '<span class="card-term right">white king</span> or white kingside?',
  );
});
it("keeps localized controls and binds opacity only to the original board", () => {
  expect(splitCopy("Frage ##choice1 ##T ##pY ##xT", "de")).toEqual({
    question: "Frage Option 1",
    hints: ["Ja"],
  });
  const raw = {
    QuestionFEN: "8/8/8/2Q5/8/8/8/8",
    QuestionFenStyle: "c5,p,opacity,0.2",
  };
  const board = { ...diagrams().cards[0].front[0], fen: raw.QuestionFEN };
  expect(originalOpacity(raw, board, false, 0)).toEqual({ c5: 0.2 });
  expect(originalOpacity(raw, board, false, 1)).toEqual({});
  expect(
    originalOpacity(
      raw,
      { ...board, fen: board.fen.replace("Q", "K") },
      false,
      0,
    ),
  ).toEqual({});
  expect(pieceOpacity("c5,p,opacity,0.0")).toEqual({});
  expect(
    annotationProblems({
      ...raw,
      QuestionFenStyle: "c5,,border,2px dashed turquoise",
    }),
  ).toContain("Unknown border color in QuestionFenStyle");
});

it("reports changed IDs, positions, endpoints, duplicate losses and opacity by card", () => {
  const before = diagrams().cards.slice(0, 1);
  const card = before[0];
  card.front[0].fen = "8/8/8/8/8/8/8/Q7";
  card.legacy = {
    QuestionFEN: card.front[0].fen,
    QuestionFenStyle: "a1,p,opacity,0.5",
  };
  const marks = card.back[0].marks;
  marks.push({ ...marks[0] });
  const after = structuredClone(before);
  expect(compareAnnotations(before, after)).toEqual({ lost: 0, issues: [] });
  after[0].front[0].orientation = "black";
  after[0].back[0].marks.pop();
  after[0].back[0].marks[0].to = "e7";
  after[0].legacy!.QuestionFenStyle = "a2,p,opacity,0.5";
  const report = compareAnnotations(before, after);
  expect(report.lost).toBe(2);
  expect(report.issues.every((i) => i.id === card.id)).toBe(true);
  expect(report.issues.map((i) => i.problem)).toEqual(
    expect.arrayContaining([
      expect.stringContaining("orientation"),
      expect.stringContaining("opacity"),
    ]),
  );
  after[0].id = "other";
  expect(compareAnnotations(before, after).lost).toBe(marks.length);
});
it("flags missing localized hints and ambiguous response labels without flagging multi-board exercises", () => {
  const c = structuredClone(pool.find((e) => e.format === "fact")!.card);
  c.hints = [{ en: "Think." }];
  c.options = [
    { id: "a", text: { en: "Yes", de: "Ja" }, correct: true },
    { id: "b", text: { en: "Yes", de: "Nein" }, correct: false },
  ];
  expect(editorialWarnings(c, ["de", "en"]).map((w) => w.problem)).toEqual([
    "Missing hint 1 · de",
    "Ambiguous answer label · en",
  ]);
  expect(pool.flatMap((e) => editorialWarnings(e.card, ["de", "en"]))).toEqual(
    [],
  );
});
it("uses the annotated palette across the exercise decks", () => {
  for (const project of [diagrams(), mateProject(), academy]) {
    for (const role of roles)
      expect(project.layout.palette[role]).toBe(legend[role].color);
  }
});

it("keeps local scan summaries anonymous and reports incomplete choices", () => {
  const c = structuredClone(pool.find((e) => e.format === "fact")!.card);
  c.answer.de = "";
  c.options.find((o) => !o.correct)!.text.de = "";
  const issues = editorialWarnings(c, ["de"]);
  expect(categoryCounts(issues)).toEqual({
    "Missing answer": 1,
    "Missing answer label": 1,
  });
  expect(JSON.stringify(categoryCounts(issues))).not.toContain(c.id);
});
it("draws candidate rings with the same cue and palette as the key", () => {
  const board = diagrams().cards[0].front[0];
  board.marks = [{ role: "candidate", shape: "circle", from: "d5", stage: 1 }];
  const html = renderToStaticMarkup(
    <Diagram board={board} palette={academy.layout.palette} stage={1} />,
  );
  expect(html).toContain('stroke="' + legend.candidate.color + '"');
  expect(html).toContain('stroke-dasharray="' + legend.candidate.dash + '"');
});

it("scans each public catalogue independently and fails on unresolved markers or lost marks", () => {
  const lines = execFileSync(
    process.execPath,
    ["scripts/check-annotations.ts"],
    { encoding: "utf8", env: { ...process.env, CI: "true" } },
  )
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  expect(lines.map((line) => line.name)).toEqual([
    "academy",
    "diagrams",
    "mate",
    "quiz",
    "publicSamples",
    "pool",
  ]);
  for (const line of lines) {
    expect(line.cards).toBeGreaterThan(0);
    expect(line.unknown).toEqual([]);
    expect(line.issues).toEqual([]);
    expect(line.lost).toBe(0);
  }
}, 15000);
