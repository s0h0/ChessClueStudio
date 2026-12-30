import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import { expect, it } from "vitest";
import { parse, squares } from "../src/model";

const { cards } = parse(
  JSON.parse(readFileSync("public/ChessClue-332.json", "utf8")),
);
const get = (id: number) => cards.find((c) => c.id === String(id))!;
it("keeps the reviewed diagrams in sync with the legal solution", () => {
  const lines: Record<number, string> = {
    33: "Kd5",
    35: "Kg8",
    64: "Rxd3",
    69: "Kxf3",
    80: "Nc3+",
    90: "Rb1#",
    93: "Qxh2+ Kxh2 Rh4#",
    98: "O-O",
    103: "O-O-O",
    119: "Qg6+",
    118: "Qxf6",
    143: "Nf6",
    159: "d4",
    165: "Kxe2",
    161: "Nf6",
    169: "Ra8#",
  };
  for (const [id, line] of Object.entries(lines)) {
    const c = get(Number(id)),
      game = new Chess(c.front[0].fen);
    if (id === "35") expect(game.moves()).toEqual(["Kg8"]);
    for (const san of line.split(" "))
      expect(game.move(san, { strict: true }).san, id).toBe(san);
    expect(game.fen(), id).toBe(c.back[0].fen);
    if (id === "118") expect(game.isStalemate()).toBe(true);
  }
  const opening = new Chess();
  for (const move of ["e4", "e5", "Qg4"]) opening.move(move);
  expect(opening.fen()).toBe(get(161).front[0].fen);
  expect(get(27).back[0].fen.startsWith("7R/")).toBe(true);
});
it("checks German mate notation and forced replies against the starting boards", () => {
  const letters: Record<string, string> = { S: "N", L: "B", T: "R", D: "Q" };
  const mates = cards.filter((c) => c.id.startsWith("lichess-"));
  expect(mates.length).toBeGreaterThanOrEqual(40);
  for (const c of mates) {
    const game = new Chess(c.front[0].fen);
    const moves = c.answer.de
      .replace(/\[solution\|([^\]]+)\]/g, "$1")
      .split(" ");
    for (const [index, move] of moves.entries()) {
      const san = move.replace(/^[SLTD]/, (s) => letters[s]);
      expect(c.answer.en.split(" ")[index], c.id).toBe(
        "[solution|" + san + "]",
      );
      if (index === 1) expect(game.moves(), c.id).toEqual([san]);
      expect(game.move(san, { strict: true }).san, c.id).toBe(san);
    }
    expect(game.isCheckmate(), c.id).toBe(true);
    expect(c.explanation.de, c.id).toMatch(/[a-h][1-8]/);
  }
});
it("keeps one solution per choice and varies its position across the master and strategy set", () => {
  const choices = cards.filter((c) => c.options.length);
  for (const c of choices)
    expect(
      c.options.filter((o) => o.correct),
      c.id,
    ).toHaveLength(1);
  for (const group of [
    choices,
    choices.filter((c) => Number(c.id) >= 122 && Number(c.id) <= 169),
  ]) {
    const counts = [0, 0, 0, 0];
    for (const c of group)
      if (c.options.length === 4)
        counts[c.options.findIndex((o) => o.correct)]++;
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(Math.max(...counts)).toBeLessThanOrEqual(1.5 * Math.min(...counts));
  }
});

it("starts Foundations with 32 ordered teaching cards and hides solutions", () => {
  const block = cards.slice(0, 32);
  expect(new Set(block.map((c) => c.objective)).size).toBe(8);
  block.forEach((card, i) => {
    expect(card.id).toBe("M01-board-" + String(i + 1).padStart(3, "0"));
    expect(card.editions[0]).toMatchObject({ deck: "basics", order: i + 1 });
    expect(card.prerequisites).toBe(
      block[4 * Math.floor(i / 4) - 1]?.objective ?? "",
    );
    expect(card.stage).toBe(["P1", "P2", "P3", "P5"][i % 4]);
    for (const board of card.front) {
      expect(board.kind).toBe("teaching");
      expect(
        board.marks.every(
          (m) =>
            m.stage === 0 && ["neutral", "candidate", "focus"].includes(m.role),
        ),
      ).toBe(true);
    }
    expect(card.back[0].marks.every((m) => m.stage === 4)).toBe(true);
    for (const board of [...card.front, ...card.back])
      expect(board.orientation).toBe("white");
    expect(card.editions.some((e) => e.deck === "m01-start")).toBe(i % 4 !== 2);
    expect(card.difficulty).toBeLessThanOrEqual(3);
  });
  expect(
    cards
      .slice(32)
      .every((c) =>
        c.editions.every(
          (e) => e.deck !== "basics" || (e.order ?? Infinity) > 32,
        ),
      ),
  ).toBe(true);
});

it("keeps the short course playable and preserves the original 32 cards separately", () => {
  const original = parse(
    JSON.parse(readFileSync("docs/archive/M01-original.json", "utf8")),
  );
  expect(original.cards.map((c) => c.id)).toEqual(
    cards.slice(0, 32).map((c) => c.id),
  );
  expect(original.cards[31].front[0].orientation).toBe("black");
  const short = cards.flatMap((c) =>
    c.editions.filter((e) => e.deck === "m01-start"),
  );
  expect(short).toHaveLength(24);
  expect(new Set(short.map((e) => e.points))).toEqual(new Set([1, 2, 3, 4, 5]));
});

it("loads ten complete German mini-decks with equivalent XML", async () => {
  const { masterXml } = await import("../scripts/master-xml.mjs");
  const { issues } = await import("../src/model");
  const raw = JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8"));
  expect(readFileSync("public/ChessClueMaster.xml", "utf8")).toBe(
    masterXml(raw),
  );
  const project = parse(raw);
  expect(project.languages).toEqual(["de"]);
  expect(project.cards).toHaveLength(478);
  expect(project.cards.flatMap((c) => issues(c, project))).toEqual([]);
  expect(
    project.decks.map((d) => {
      const deck = project.cards.filter((c) => c.editions[0].deck === d.id);
      expect(deck.filter((c) => c.kind === "choice")).toHaveLength(
        [8, 8, 8, 8, 1, 2, 0, 0, 1, 0][Number(d.id.slice(-2)) - 1],
      );
      expect(deck.filter((c) => c.objective === "Abschluss")).toEqual(
        deck.slice(-4),
      );
      return deck.length;
    }),
  ).toEqual([35, 35, 83, 51, 51, 51, 51, 35, 43, 43]);
});

it("shows the final mating position on all mini-deck mate solutions", async () => {
  const p = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const extra = parse(JSON.parse(readFileSync("public/Deck-07-Extra.json", "utf8")));
  const { issues } = await import("../src/model");
  expect(extra.cards.flatMap(c => issues(c, extra))).toEqual([]);
  expect(extra.cards).toHaveLength(16);
  // Preserve all 36 original solutions even when the printed answer uses plain language.
  const solutions: Record<string, string> = {
    "001KR": "Rf8#",
    "00465": "Rxf8#",
    "005Ep": "Rd8#",
    "000pA": "Rb8#",
    "004iZ": "Qxg7#",
    "000rZ": "Qxh2#",
    "0082f": "Qxg7#",
    "0000H": "Qg2#",
    "001pC": "Nf2#",
    "002Q2": "Nxg3#",
    "007QU": "Nh6#",
    "004JD": "Nc2#",
    "002vV": "Rh1#",
    "007bH": "Qxg7#",
    "003AX": "Qxh7#",
    "002HE": "Qg3#",
    "00DYf": "Rc1+ Rxc1 Rxc1#",
    "0042j": "Qxd8+ Qxd8 Rxd8#",
    "007mr": "Rd1+ Rxd1 Rxd1#",
    "00Cwz": "Rb1+ Rxb1 Nc2#",
    "00CFp": "Qd1+ Qf1 Qxf1#",
    "0071N": "Rc8+ Rd8 Rxd8#",
    "008aL": "Rb1+ Rd1 Rxd1#",
    "008GK": "Rf8+ Rd8 Rxd8#",
    "002Mm": "Qh8+ Ke7 Qxg7#",
    "0092z": "Qxf7+ Kh8 Qxg7#",
    "006HV": "b3+ Ka3 Qa1#",
    "009wR": "Rf1+ Kg2 Rg1#",
    "001om": "Bf2+ g3 Bxg3#",
    "005nD": "Qxe6+ Ne7 Qf7#",
    "005Bm": "Ng6+ Kg8 Qh8#",
    "007ku": "Qh5+ Kf6 Bg5#",
    "004zI": "Qh8#",
    "003IX": "Ng3#",
    "009lk": "Qd1+ Re1 Qxe1#",
    "006pe": "Nf5+ Kh7 Qg7#",
  };
  const puzzles = [...p.cards, ...extra.cards].filter(c =>
    c.source.startsWith("https://lichess.org/training/"),
  );
  expect(puzzles.map(c => c.source.split("/").at(-1)).sort()).toEqual(
    Object.keys(solutions).sort(),
  );
  for (const c of puzzles) {
    const g = new Chess(c.front[0].fen);
    const line = solutions[c.source.split("/").at(-1)!].split(" ");
    for (const [i, san] of line.entries()) {
      if (i === 1) expect(g.moves(), c.id).toHaveLength(1);
      const move = g.move(san, { strict: true });
      expect(c.answer.de + " " + c.explanation.de, c.id).toContain(move.to);
    }
    const last = g.history({ verbose: true }).at(-1)!;
    expect(c.back[0].marks, c.id).toContainEqual(
      expect.objectContaining({ role: "solution", from: last.from, to: last.to }),
    );
    expect(g.isCheckmate(), c.id).toBe(true);
    expect(c.back[0].fen, c.id).toBe(g.fen());
    expect(c.back[0].marks[0].from).toBe(
      g.history({ verbose: true }).at(-1)?.to,
    );
  }
});

it("keeps M01 comparisons, choices and targets consistent", () => {
  const raw = JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8"));
  const deck = parse(raw).cards.filter(
    (c) =>
      c.editions[0].deck === "mini-01" &&
      !["creative", "rules"].includes(c.kind),
  );
  for (const card of deck) {
    expect(
      card.answer.de.match(/\[(correct|candidate|focus)\|[^\]]+\]/g),
    ).toHaveLength(1);
    expect(card.question.de + card.answer.de + card.explanation.de).not.toMatch(
      /Kreis|\bRing/,
    );
    for (const b of [...card.front, ...card.back])
      expect(b.marks.some((m) => m.shape === "circle")).toBe(false);
    if (!card.front.length) {
      expect(card.kind).toBe("choice");
      const correct = card.options.filter((o) => o.correct);
      expect(correct).toHaveLength(1);
      expect(card.answer.de.startsWith(correct[0].id + " · ")).toBe(true);
    }
  }
  for (const i of [4, 20])
    expect(deck[i].hints.slice(0, deck[i].visible)).toHaveLength(1);
  expect(deck[28].visible).toBe(0);
  expect(deck[6].options.map((o) => o.text.de)).toEqual(["Ja", "Nein"]);
  for (const [i, targets] of [
    [3, ["d4"]],
    [5, ["a1"]],
    [6, ["h1"]],
    [7, ["h1", "a8"]],
  ] as const) {
    expect(
      deck[i].back[0].marks
        .filter((m) => m.role === "correct")
        .map((m) => m.from),
    ).toEqual(targets);
  }
  for (const index of [4, 28]) {
    const { front, back } = deck[index];
    expect(front.map((b) => b.label)).toEqual(["A", "B"]);
    expect(front.map((b) => !!b.inverted)).toEqual([index === 4, index === 28]);
    expect(
      back.find((b) =>
        b.marks.some((m) => m.from === "h1" && m.role === "correct"),
      )?.label,
    ).toBe(index === 4 ? "B" : "A");
  }
  expect(
    deck[16].front[0].marks.map((m) => [m.letter, m.role, m.from, m.to]),
  ).toEqual([
    ["A", "focus", "b2", "b7"],
    ["B", "candidate", "d2", "h2"],
    ["C", "neutral", "c3", "g7"],
  ]);
  expect(deck[18].back[0].marks.at(-1)).toMatchObject({
    from: "e5",
    role: "correct",
  });
});

it("awards exactly one participation point before the four Deck 01 tests", async () => {
  const { issues } = await import("../src/model");
  const { deckCards } = await import("../src/order");
  const p = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const deck = deckCards(p, "mini-01");
  for (const d of p.decks) {
    const [rules, story, ...play] = deckCards(p, d.id);
    expect(story.kind).toBe("rules");
    expect(story.objective).toBe("Geschichtenkarte");
    expect(story.editions[0].points).toBeUndefined();
    expect(story.explanation.de).toContain("vom Brett");
    expect(rules.kind).toBe("rules");
    expect(rules.editions[0].points).toBeUndefined();
    expect(play.some((c) => c.kind === "rules")).toBe(false);
    expect(play.filter((c) => c.kind === "creative")).toEqual([
      play[(play.length - 1) / 2],
    ]);
    expect(play.at(-4)?.objective).toBe("Abschluss");
    expect([rules, story, ...play].map((c) => c.editions[0].order)).toEqual(
      Array.from({ length: play.length + 2 }, (_, i) => i),
    );
  }
  const edited = structuredClone(p);
  edited.cards = edited.cards.filter(
    (c) => !["M01-mini-001", "M01-mini-002"].includes(c.id),
  );
  expect(deckCards(edited, "mini-01")[17].kind).toBe("creative");
  const prompt = deck[18];
  expect(deck.filter((c) => c.kind === "creative")).toEqual([prompt]);
  expect(prompt.editions[0].points).toBe(1);
  expect(prompt.answer).toEqual({});
  expect(prompt.options).toEqual([]);
  expect(prompt.reverse?.startsWith("data:image/jpeg;base64,")).toBe(true);
  expect(deck.slice(-4).map((c) => c.objective)).toEqual(
    Array(4).fill("Abschluss"),
  );
  expect(
    deck.slice(2, -4).reduce((sum, c) => sum + c.editions[0].practiceStars!, 0),
  ).toBe(82);
  expect(issues({ ...prompt, answer: { de: "Bonbons" } }, p)).toContain(
    "Creative cards have no correct answer",
  );
  expect(
    issues({ ...prompt, editions: [{ ...prompt.editions[0], points: 2 }] }, p),
  ).toContain("Creative cards award one point");
  expect(issues({ ...prompt, reverse: undefined }, p)).toContain(
    "Add an example image on the back",
  );
});

it("keeps all 32 Deck 02 exercises answerable and shows the solved position", () => {
  const deck = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  ).cards.filter((c) => /^M02-mini-\d{3}$/.test(c.id));
  expect(deck).toHaveLength(32);
  for (const [i, c] of deck.entries()) {
    expect(
      c.answer.de.match(/\[(correct|focus|candidate)\|[^\]]+\]/g),
      c.id,
    ).toHaveLength(1);
    expect(c.back.length, c.id).toBeGreaterThan(0);
    if (!c.front.length) {
      expect(c.kind).toBe("choice");
      const correct = c.options.filter((o) => o.correct);
      expect(correct).toHaveLength(1);
      expect(c.answer.de.startsWith(correct[0].id + " · ")).toBe(true);
    }
    for (const b of [...c.front, ...c.back])
      expect(b.marks.every((m) => m.shape === "square")).toBe(true);
    if (i >= 28) expect(c.visible).toBe(0);
  }
  const rows = (n: number) => deck[n - 1].back[0].fen.split(" ")[0].split("/");
  // First encounters need an actionable clue, even within a familiar topic.
  for (const n of [
    1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24,
    27, 28,
  ]) {
    const card = deck[n - 1];
    expect(
      card.hints.slice(0, card.visible).map((h) => h.de),
      card.id,
    ).toEqual([expect.stringMatching(/\S/)]);
  }
  // 20 of 35 is exercise 17 after both inserts and the imagination card.
  expect(deck[16].editions[0].order).toBe(19);
  expect(rows(17).join("/")).toBe("8/pppppppp/8/8/8/8/PPPPPPPP/R6R");
  for (const n of [14, 16, 17, 18, 19, 20, 21, 22, 24]) {
    const previous = n === 24 ? 22 : n - 1;
    expect(deck[n - 1].front[0].fen, deck[n - 1].id).toBe(
      deck[previous - 1].back[0].fen,
    );
  }
  expect(rows(24).join("/")).toBe(new Chess().fen().split(" ")[0]);
  expect(rows(10).slice(3, 5)).toEqual(["1kqrbnp1", "1KQRBNP1"]);
  expect(rows(11)[7]).toBe("RN4NR");
  expect(rows(15)[6]).toBe("PPPPPPPP");
  expect([17, 18, 19, 21].map((n) => rows(n)[7])).toEqual([
    "R6R",
    "RN4NR",
    "RNB2BNR",
    "RNBQ1BNR",
  ]);
  expect(rows(22)[0]).toBe("rnbq1bnr");
  expect(deck[22].front.map((b) => b.label)).toEqual(["A", "B"]);
  expect(
    deck[22].back
      .filter((b) => b.marks.some((m) => m.role === "correct"))
      .map((b) => b.label),
  ).toEqual(["A"]);
  expect(rows(31)[0]).toBe("rnbqkbnr");
  expect(rows(32).join("/")).toBe(new Chess().fen().split(" ")[0]);
});

it("starts all six Deck 03 stories with one demonstrated move on a 5×5 board", async () => {
  const { deckCards } = await import("../src/order");
  const project = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const stack = deckCards(project, "mini-03");
  expect(stack[0].kind).toBe("rules");
  expect(stack[42].kind).toBe("creative");
  expect(stack[42].editions[0].points).toBe(1);
  const tasks = stack.filter((c) => /^M03-mini-\d{3}$/.test(c.id));
  // Only the guard changes. Do not rely on pawn attacks before task 55.
  const guarded = tasks[32].front[0].fen;
  expect(guarded.replace("4r3", "8")).toBe(tasks[33].front[0].fen);
  expect(guarded).toContain("/3Kp3/");
  expect(tasks[6].front[0].fen.split(" ")[0]).not.toMatch(/q/);
  const starts = [
    ["r", 1, /Burgtor/, /Turm zieht gerade/],
    ["b", 10, /Falter/, /Ecke|Feldecke/],
    ["q", 18, /Bonbonküche/, /Dame darf gerade/],
    ["k", 27, /Trittsteine/, /Schritt.*sicher/],
    ["n", 36, /Reitplatz/, /Zwei Felder hoch, eins nach rechts/],
    ["p", 47, /Bauernrennen/, /gerade nach oben.*freies Feld/],
  ] as const;
  expect(tasks.filter((c) => c.stage === "P1")).toHaveLength(6);
  for (const [piece, position, story, clue] of starts) {
    const c = tasks[position - 1];
    expect(c.stage).toBe("P1");
    expect(tasks.find((t) => t.objective === c.objective)?.id).toBe(c.id);
    expect(c.question.de, c.id).toMatch(story);
    expect(c.question.de).toMatch(/Pfeil.*\?$/);
    expect(
      c.hints
        .slice(0, c.visible)
        .map((h) => h.de)
        .join(" "),
      c.id,
    ).toMatch(clue);
    for (const early of tasks.slice(position - 1, position + 2)) {
      for (const b of [...early.front, ...early.back])
        expect(b).toMatchObject({
          cutout: 5,
          coordinates: false,
          kind: "teaching",
        });
      expect(
        [
          early.question.de,
          early.answer.de,
          early.explanation.de,
          ...early.hints.map((h) => h.de),
        ].join(" "),
      ).not.toMatch(/\b[a-h][1-8]\b/);
    }
    const [board] = c.front;
    const [target, arrow] = board.marks;
    expect(board.marks).toHaveLength(2);
    expect(target).toMatchObject({ shape: "square", role: "focus", stage: 0 });
    expect(arrow).toMatchObject({
      shape: piece === "n" ? "bent" : "arrow",
      role: "focus",
      stage: 0,
      to: target.from,
    });
    const chess = new Chess(board.fen, { skipValidation: true });
    const move = chess.move({ from: arrow.from, to: target.from });
    expect(move.piece).toBe(piece);
    expect(chess.fen().split(" ")[0]).toBe(c.back[0].fen.split(" ")[0]);
    expect(c.answer.de).toContain("[correct|Ja]");
  }
  const sayings = new Set<string>();
  for (const c of tasks.slice(74, 76)) {
    if (c.visual?.type !== "matching" || c.visual.mode !== "rules")
      throw Error("Missing motto pairs");
    for (const item of c.visual.items) {
      const phrase = item.caption.de.replaceAll("\n", " ");
      const examples = tasks
        .slice(0, 74)
        .filter((t) =>
          [
            t.explanation.de,
            ...t.hints.slice(0, t.visible).map((h) => h.de),
          ].some((s) => s.includes(phrase)),
        );
      expect(examples.length, phrase).toBeGreaterThanOrEqual(2);
      sayings.add(item.piece);
    }
  }
  expect([...sayings].sort().join("")).toBe("BKNPQR");
  const formats = tasks.map((c) => c.source.split(" · ").at(-1));
  for (const name of [
    "Folge der Spur",
    "Erlaubt oder verboten?",
    "Finde den Fehler",
    "Sammle die Bonbons",
    "Hindernis",
    "Fußspuren",
    "Bring mich ans Ziel",
    "Zaubere eine Figur weg",
    "Wer bin ich?",
    "Male meinen Weg",
    "Mach es vor",
    "Was hat sich verändert?",
  ])
    expect(formats).toContain(name);
  // Tasks can also require moves from another topic. Matching names (053)
  // needs only Deck 02, while a footprint or an arrow already tests a move.
  const requires = new Map<number, number[]>([
    [9, [1, 5]], // queen combines rook and bishop
    [50, [1, 5, 9]],
    [15, [1, 13]], // unsafe square on rook file
    [16, [9, 13]],
    [52, [1, 5, 13]],
    [49, [5, 13, 17]],
    [51, [18]],
    [59, [1, 5, 19]], // only the knight can jump
    [56, [1, 9, 13]],
    [26, [25]], // both squares must be clear
    [30, [22, 29]],
    [77, [33]],
    [34, [77, 33]], // capture versus attack
    [35, [5, 77]],
    [66, [35]],
    [67, [9, 5]],
    [10, [67]],
    [73, [43]],
    [57, [1, 5, 17]],
    [41, [19, 75, 77]],
    [43, [15, 77]],
    [60, [9, 17, 29]],
    [45, [1, 5]],
    [46, [13, 17]],
    [47, [28, 30]],
    [48, [35, 36, 44]],
  ]);
  const seen = new Set<number>();
  for (const c of tasks) {
    const id = Number(c.id.slice(-3));
    for (const prior of requires.get(id) ?? [])
      expect(seen.has(prior), c.id + " requires " + prior).toBe(true);
    seen.add(id);
  }
  for (const id of requires.keys()) expect(seen.has(id)).toBe(true);
});

it("rejects hidden pieces and invalid targets in teaching cutouts", async () => {
  const { issues } = await import("../src/model");
  const project = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const c = project.cards.find((c) => c.id === "M03-mini-001")!;
  const b = c.front[0];
  const errors = issues(
    {
      ...c,
      front: [
        {
          ...b,
          coordinates: true,
          fen: b.fen.replace(/^8/, "7r"),
          marks: [
            { ...b.marks[0], from: "c2", token: "star" },
            { ...b.marks[1], to: "h8" },
          ],
        },
      ],
    },
    project,
  );
  expect(errors).toEqual(
    expect.arrayContaining([
      "Use a teaching board without coordinates for a cutout",
      "Piece outside teaching cutout",
      "Annotation outside teaching cutout",
      "Use tokens on empty teaching squares",
    ]),
  );
});

it("keeps the Deck 03 practice and final transfers consistent", async () => {
  const { deckCards } = await import("../src/order");
  const project = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const deck = deckCards(project, "mini-03").filter((c) =>
    /^M03-mini-\d{3}$/.test(c.id),
  );
  expect(deck).toHaveLength(80);
  const card = (n: number) =>
    deck.find((c) => c.id.endsWith("-" + String(n).padStart(3, "0")))!;
  expect(deck.slice(-4).map((c) => c.stage)).toEqual(["P5", "P5", "P5", "P5"]);
  expect(deck.filter((c) => c.visual?.type === "matching")).toHaveLength(6);
  expect(deck.filter((c) => c.visible)).toHaveLength(58);
  expect(
    deck.slice(0, 76).reduce((s, c) => s + c.editions[0].practiceStars!, 1),
  ).toBe(207);
  for (const [i, c] of deck.entries()) {
    expect(
      c.answer.de.match(/\[(correct|focus|candidate)\|[^\]]+\]/g),
      c.id,
    ).toHaveLength(1);
    expect(
      c.back.length > 0 ||
        c.visual?.type === "matching" ||
        c.solutionVisual?.type === "pieces",
      c.id,
    ).toBe(true);
    if (c.visual?.type === "matching") {
      const { items, order } = c.visual;
      expect(order.slice().sort()).toEqual(items.map((_, k) => k));
      const key = items
        .map((_, k) => k + 1 + String.fromCharCode(65 + order.indexOf(k)))
        .join(", ");
      expect(c.answer.de).toContain("[correct|" + key + "]");
      expect(c.options).toHaveLength(0);
    } else if (!c.front.length) {
      expect(c.kind).toBe("choice");
      expect(c.options).toHaveLength(3);
      const correct = c.options.filter((o) => o.correct);
      expect(correct).toHaveLength(1);
      expect(c.answer.de.startsWith(correct[0].id + " · ")).toBe(true);
    }
    for (const b of [...c.front, ...c.back]) {
      for (const m of b.marks)
        expect(["square", "arrow", "bent"], c.id).toContain(m.shape);
    }
    if (i >= 76) expect(c.visible).toBe(0);
  }
  for (const n of [
    1, 2, 3, 5, 7, 9, 13, 17, 18, 19, 21, 22, 23, 25, 26, 28, 29, 30, 33, 34,
    35, 37, 38, 39, 40, 41, 43, 49, 50, 51, 53, 54, 55, 56, 58,
  ]) {
    const c = card(n);
    expect(
      c.hints.slice(0, c.visible).map((h) => h.de),
      c.id,
    ).toEqual([expect.stringMatching(/\S/)]);
  }
  for (const [n, label] of [
    [12, "B"],
    [65, "B"],
    [16, "A"],
  ] as const) {
    expect(card(n).front.map((b) => b.label)).toEqual(["A", "B"]);
    expect(
      card(n)
        .back.filter((b) => b.marks.some((m) => m.role === "correct"))
        .map((b) => b.label),
    ).toEqual([label]);
  }
  for (const n of [17, 18, 19, 20, 41, 46, 74, 75, 76]) {
    const jumps = card(n).back[0].marks.filter((m) => m.to);
    expect(jumps).toHaveLength(n === 20 ? 2 : 1);
    for (const m of jumps) expect(m.shape).toBe("bent");
  }
  for (const [n, from, to, piece] of [
    [29, "e4", "d5", "P"],
    [47, "f4", "g3", "p"],
  ] as const) {
    const cells = squares(card(n).back[0].fen)!;
    const at = (s: string) =>
      cells[(8 - Number(s[1])) * 8 + "abcdefgh".indexOf(s[0])];
    expect(at(from)).toBe(".");
    expect(at(to)).toBe(piece);
  }
  for (const n of [26, 31, 35, 48]) {
    const marks = card(n).back[0].marks;
    const obstacle = marks.find((m) => m.role === "incorrect")!;
    expect(marks.some((m) => m.to === obstacle.from)).toBe(false);
  }
});

it("validates the visible matching bank and rejects stale answer keys", async () => {
  const { issues } = await import("../src/model");
  const p = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const c = p.cards.find((c) => c.id === "M03-mini-049")!;
  if (c.visual?.type !== "matching") throw Error("Missing footprint card");
  expect(
    issues({ ...c, visual: { ...c.visual, order: [1, 1, 1] } }, p),
  ).toContain("Match every item exactly once");
  expect(
    issues({ ...c, visual: { ...c.visual, order: [0, 1, 2] } }, p),
  ).toContain("Matching key differs from the solved pairs in de");
  const values = p.cards.find((c) => c.id === "M03-mini-054")!.visual;
  if (values?.type !== "matching") throw Error("Missing value match");
  expect(
    Object.fromEntries(values.items.map((i) => [i.piece, i.caption.de])),
  ).toEqual({
    BN: "Je 3 Bauern",
    K: "Unbezahlbar",
    Q: "9 Bauern",
    P: "1 Bauer",
    R: "5 Bauern",
  });
  const score: Record<string, number> = { R: 5, N: 3, B: 3 };
  const teams = p.cards.find((c) => c.id === "M03-mini-055")!.options;
  expect(
    teams.map((o) => [...o.pieces!].reduce((s, p) => s + score[p], 0)),
  ).toEqual([8, 9, 10]);
  expect(teams.map((o) => o.correct)).toEqual([false, true, false]);
});

it("shows every reachable square within each movement cutout", async () => {
  const { reaches } = await import("../src/reaches");
  for (const piece of ["N", "K", "B", "R", "Q"] as const) {
    const game = new Chess("8/8/8/8/3" + piece + "4/8/8/8 w - - 0 1", {
      skipValidation: true,
    });
    const targets = game.moves({ verbose: true }).map((m) => m.to);
    for (let x = -2; x <= 2; x++)
      for (let y = -2; y <= 2; y++) {
        const target = "abcdefgh"[3 + x] + (4 - y);
        expect(reaches(piece, x, y), piece + target).toBe(
          targets.some((t) => t === target),
        );
      }
  }
});

it("scaffolds each mini-deck from the first hint to four unaided transfers", () => {
  const { cards, decks } = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  for (const { id } of decks.slice(3)) {
    const stack = cards.filter((c) => c.editions[0].deck === id);
    expect(stack[0].kind).toBe("rules");
    expect(stack[2 + (stack.length - 3) / 2].kind).toBe("creative");
    const tasks = stack.filter((c) => !["creative", "rules"].includes(c.kind));
    expect(
      tasks.some((c) => c.visual?.type === "matching"),
      id,
    ).toBe(true);
    expect(
      tasks.some((c) => c.front.length === 2),
      id,
    ).toBe(true);
    const topics = new Set<string>();
    for (const c of tasks) {
      if (c.objective === "Abschluss") expect(c.visible, c.id).toBe(0);
      else if (!topics.has(c.objective) && c.objective !== "Spaß und Wissen")
        expect(c.visible, c.id).toBe(1);
      topics.add(c.objective);
      expect(
        c.answer.de.match(/\[(correct|candidate|focus)\|[^\]]+\]/g),
        c.id,
      ).toHaveLength(1);
      expect(c.question.de + c.answer.de + c.explanation.de, c.id).not.toMatch(
        /\bRing|eingekreist|\[solution\|/,
      );
      if (c.front.length) {
        expect(c.back, c.id).toHaveLength(c.front.length);
        expect(
          c.back.some((b) => b.marks.length > 0),
          c.id,
        ).toBe(true);
        for (const b of [...c.front, ...c.back])
          expect(
            b.marks.some((m) => m.shape === "circle"),
            c.id,
          ).toBe(false);
        if (c.front.length === 2) {
          const correct = c.back.filter((b) =>
            b.marks.some((m) => m.role === "correct"),
          );
          expect(correct, c.id).toHaveLength(1);
          expect(c.answer.de).toContain(
            correct[0].label === "A" ? "[focus|A]" : "[candidate|B]",
          );
        }
      } else if (c.visual?.type !== "matching") {
        expect(c.kind, c.id).toBe("choice");
        expect(c.options, c.id).toHaveLength(3);
        const right = c.options.filter((o) => o.correct);
        expect(right, c.id).toHaveLength(1);
        expect(c.answer.de.startsWith(right[0].id + " · "), c.id).toBe(true);
      }
    }
  }
});

it("keeps arrow choices distinct and the forced block separate from the mating attack", () => {
  const { cards } = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  for (const id of ["M05-mini-017", "M06-mini-007", "M10-mini-026"]) {
    const c = cards.find((c) => c.id === id)!;
    const paths = c.front[0].marks.filter((m) => m.letter);
    expect(paths.map((m) => m.letter)).toEqual(["A", "B", "C"]);
    const directions = paths.map((m) =>
      Math.atan2(
        Number(m.to![1]) - Number(m.from[1]),
        m.to!.charCodeAt(0) - m.from.charCodeAt(0),
      ),
    );
    expect(new Set(directions).size, id).toBe(3);
    const chosen = paths.find((m) =>
      c.answer.de.includes(m.letter + " nach " + m.to),
    );
    expect(chosen, id).toBeDefined();
    expect(c.back[0].marks).toContainEqual(
      expect.objectContaining({ role: "correct", from: chosen!.to }),
    );
    expect(
      squares(c.back[0].fen)![
        8 * (8 - Number(chosen!.to![1])) + "abcdefgh".indexOf(chosen!.to![0])
      ],
    ).toBe(id.startsWith("M05") ? "Q" : id.startsWith("M06") ? "N" : "R");
  }
  const task = cards.find((c) => c.id === "M07-mini-038")!;
  const mate = new Chess(task.back[0].fen);
  expect(mate.attackers("f7", "w")).toContain("f1");
  expect(mate.attackers("e7", "w")).toContain("f7");
  expect(task.explanation.de).toMatch(/d5 .*e7.*f7.*Turm.*f1/);
});

it("introduces chess vocabulary in playing order before using it independently", async () => {
  const { deckCards } = await import("../src/order");
  const project = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const lessons = (deck: string) =>
    deckCards(project, deck)
      .filter((c) => c.kind !== "rules")
      .map((c) => {
        const captions = [c.visual, c.solutionVisual].flatMap((v) =>
          v?.type === "matching" || v?.type === "pieces"
            ? v.items.map((i) => i.caption.de)
            : [],
        );
        const hint = c.hints
          .slice(0, c.visible)
          .map((h) => h.de)
          .join(" ");
        const text = [
          c.question.de,
          hint,
          ...c.options.map((o) => o.text.de),
          ...captions,
          c.answer.de,
          c.explanation.de,
        ].join(" ");
        return { c, text, hint };
      });
  // Include distractors and the reverse. New vocabulary must not slip in there first.
  const introductions: [RegExp, string, RegExp][] = [
    [/diagonal/i, "M01-mini-017", /schräg.*Ecken/],
    [/Diagonale/, "M03-mini-005", /Ecke.*schräge.*Diagonale/],
    [/Partie/, "M02-mini-009", /Partie ist ein Spiel/],
    [/schlagen|schlägt/i, "M03-mini-077", /vom Brett/],
    [/angriff|greif\w* .*\ban\b/i, "M03-mini-034", /schlagen.*greifst/],
    [/\bSchach\b/, "M04-mini-001", /bis zum König ziehen.*greift er ihn an/],
    [/\b(?:schach)?matt\b/i, "M04-mini-013", /fliehen.*schlagen/],
    [/greift.*an/i, "M05-mini-001", /schlagen.*greift/],
    [/\bMaterial\b/i, "M05-mini-031", /Figuren.*Wert/],
    [/greift.*an/i, "M06-mini-001", /schlägt.*schräg.*Pfeil/],
    [/Schach/, "M06-mini-008", /Angriff auf den König heißt Schach/],
    [/fessel/i, "M06-mini-013", /Linie/],
    [/Springer/i, "M06-mini-005", /zwei Felder.*eins zur Seite/],
    [/Schach/, "M07-mini-001", /bis zum König.*Schach/],
    [/Patt/, "M07-mini-007", /Ohne Schach.*Patt/],
    [/Grundreihenmatt/i, "M07-mini-013", /Springer.*L/],
    [/\bEröffnung\b/i, "M08-mini-001", /ersten Züge/],
    [/rochier|Rochade/, "M08-mini-013", /König und rechter Turm zusammen/],
    [/\bEndspiel\b/i, "M09-mini-001", /wenige Figuren/],
    [/Schach/, "M09-mini-020", /Angriff auf den König heißt Schach/],
    [/\bmatt\b/i, "M09-mini-021", /Schach.*keine Rettung/],
    [/\bSchach\b/, "M10-mini-025", /Angriff auf den König heißt Schach/],
    [/Patt/, "M10-mini-027", /keinen erlaubten Zug.*nicht im Schach/],
    [/\bBauernkette\b/i, "M10-mini-013", /erste Bauer.*Basis/],
  ];
  for (const [pattern, id, clue] of introductions) {
    const deck = "mini-" + id.slice(1, 3);
    const first = lessons(deck).find((l) => pattern.test(l.text));
    expect.soft(first?.c.id, pattern.source).toBe(id);
    expect.soft(first?.hint, id).toMatch(clue);
  }
  for (const deck of project.decks) {
    const [rules, story] = deckCards(project, deck.id);
    expect(story.objective, deck.id).toBe("Geschichtenkarte");
    expect(story.explanation.de).toMatch(/Schlagen.*vom Brett.*ihren Platz/);
    expect(rules.question.de).toContain("Ein Deck reicht für alle.");
    const tasks = lessons(deck.id).filter(({ c }) => c.kind !== "creative");
    expect(tasks[0].hint, deck.id).toMatch(/\S/);
    expect(
      tasks
        .slice(-4)
        .every(({ c, hint }) => c.objective === "Abschluss" && !hint),
      deck.id,
    ).toBe(true);
    for (const { c, text } of tasks)
      expect(text, c.id).not.toMatch(/\bDeck\s*0?\d+|vorherigen Deck/i);
    expect(rules.question.de, deck.id).toContain(
      "Spielt die Karten der Reihe nach. Mischt erst zum Wiederholen.",
    );
  }
  const attack = lessons("mini-03").find((l) => l.c.id === "M03-mini-034")!.c;
  expect(attack.back[0].fen).toBe(attack.front[0].fen);
  expect(attack.back[0].marks).toContainEqual(
    expect.objectContaining({ role: "solution", from: "a1", to: "a5" }),
  );
  const game = new Chess(attack.front[0].fen, { skipValidation: true });
  expect(game.get("a5")).toMatchObject({ type: "b", color: "b" });
  expect(game.isAttacked("a5", "w")).toBe(true);
  expect(game.isAttacked("a7", "w")).toBe(false);
});

it("builds Deck 04 from one clear attack to four independent transfers", async () => {
  const { deckCards } = await import("../src/order");
  const p = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const stack = deckCards(p, "mini-04");
  expect(stack.slice(0, 2).map((c) => c.objective)).toEqual([
    "Regelkarte",
    "Geschichtenkarte",
  ]);
  expect(stack[26].kind).toBe("creative");
  const tasks = stack.filter((c) => !["creative", "rules"].includes(c.kind));
  expect(tasks).toHaveLength(48);
  expect(
    stack
      .slice(0, -4)
      .reduce((sum, c) => sum + (c.editions[0].practiceStars ?? 0), 0),
  ).toBe(131);
  expect(tasks[39].front[0].marks).toEqual([]);
  const position = (id: number) =>
    tasks.findIndex((c) => c.id === "M04-mini-" + String(id).padStart(3, "0"));
  for (const sequence of [
    [1, 2, 3, 4, 5, 9, 12, 10, 11, 14, 13, 15, 16, 17, 18, 19],
    [21, 22, 23, 24, 25, 26, 27, 28, 47],
    [29, 30, 31, 32, 42],
    [33, 35, 34, 36, 48],
    [38, 37, 39, 40],
  ]) {
    const order = sequence.map(position);
    expect(order[0]).toBeGreaterThanOrEqual(0);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  }
  expect(tasks[0].question.de).toContain("Ist der König in Gefahr?");
  expect(tasks[0].explanation.de).toContain(
    "Ein Angriff auf den König heißt Schach",
  );
  expect(tasks[6].question.de).toContain("Auf welche zwei Felder");
  expect(tasks[6].answer.de).toContain("[correct|b1 und b2]");
  for (const c of tasks.slice(0, 3)) {
    expect(c.front[0]).toMatchObject({ cutout: 5, coordinates: false });
    expect(c.question.de + c.hints[0].de).not.toMatch(/\b[a-h][1-8]\b/);
  }
  for (const [id, rule] of [
    [1, /bis zum König ziehen.*greift er ihn an/],
    [12, /deckt/],
    [10, /zwischen.*blockierst/],
    [13, /fliehen.*schlagen.*blockieren/],
    [21, /Rochade.*zusammen/],
    [27, /überqueren/],
    [28, /Start.*Weg.*Ziel/],
    [29, /letzten? Reihe/],
    [33, /Doppelschritt.*übersprungene/],
    [34, /direkte Antwort/],
    [39, /Plus bedeutet Schach/],
    [40, /Raute.*#.*bedeutet matt/],
  ] as const) {
    const c = tasks[position(id)];
    expect(
      c.hints
        .slice(0, c.visible)
        .map((h) => h.de)
        .join(" "),
      c.id,
    ).toMatch(rule);
  }
  for (let i = 2; i < tasks.length; i++)
    expect(tasks.slice(i - 2, i + 1).every((c) => c.kind === "choice")).toBe(
      false,
    );
  for (const c of tasks.slice(-4)) {
    expect(c).toMatchObject({
      stage: "P5",
      visible: 0,
      objective: "Abschluss",
    });
    expect(c.front.length).toBe(1);
    expect(
      tasks
        .slice(0, -4)
        .some((t) => t.front.some((b) => b.fen === c.front[0].fen)),
    ).toBe(false);
  }
});

it("teaches Deck 05 with contrasting attacks and tests all three rescues", async () => {
  const { deckCards } = await import("../src/order");
  const p = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  const stack = deckCards(p, "mini-05");
  expect(stack.slice(0, 2).map((c) => c.objective)).toEqual([
    "Regelkarte",
    "Geschichtenkarte",
  ]);
  expect(stack[26].kind).toBe("creative");
  expect(
    stack
      .slice(0, -4)
      .reduce((sum, c) => sum + (c.editions[0].practiceStars ?? 0), 0),
  ).toBe(131);
  const tasks = stack.filter((c) => !["creative", "rules"].includes(c.kind));
  expect(tasks).toHaveLength(48);
  const board = (n: number, side: "front" | "back" = "front") =>
    new Chess(tasks[n - 1][side][0].fen, { skipValidation: true });
  for (const c of tasks.slice(0, 3))
    expect(c.front[0]).toMatchObject({ cutout: 5, coordinates: false });
  expect(tasks[0].hints[0].de).toMatch(/schlagen könnte.*greift er an/);
  expect(board(1).isAttacked("c1", "b")).toBe(true);
  expect(board(2).isAttacked("c1", "b")).toBe(false);
  expect(board(3, "back").fen()).toEqual(board(1).fen());
  const line = board(6);
  expect(line.attackers("d4", "b")).toEqual(["g7"]);
  expect(line.isAttacked("c3", "b")).toBe(false);
  line.remove("d4");
  expect(line.attackers("c3", "b")).toEqual(["g7"]);
  expect(board(12).get("e4")).toEqual({ color: "b", type: "r" });
  expect(board(12).attackers("e4", "w")).toEqual(["d3"]);
  expect(board(12, "back").get("e4")).toEqual({ color: "w", type: "p" });
  expect(board(27, "back").isAttacked("e2", "b")).toBe(false);
  expect(board(28, "back").attackers("e2", "b")).toEqual(["e8"]);
  expect(board(35).fen()).toEqual(board(36).fen());
  expect(board(35).attackers("d5", "w").sort()).toEqual(["d1", "g2"]);
  expect(board(36).attackers("d5", "b").sort()).toEqual(["c6", "e6"]);
  expect(tasks[20].hints[0].de).toContain("bilden die d-Linie");
  const recall = tasks[42].visual;
  if (recall?.type !== "matching") throw new Error("Missing story pairs");
  expect(recall.items.map((i) => i.piece)).toEqual(["R", "P", "B"]);
  expect(recall.items.map((i) => i.scene)).toEqual(["moat", "bridge", "gate"]);
  expect([24, 27, 30].map((n) => tasks[n - 1].scene)).toEqual(
    recall.items.map((i) => i.scene),
  );
  expect(tasks[31].explanation.de).toContain(tasks[42].hints[0].de);
  expect(tasks[42].hints[0].de).toContain(
    "Kann mich jetzt noch jemand schnappen?",
  );
  expect(tasks[1].back[0].marks.find((m) => m.to)?.to).toBe("c4");
  expect(board(8).get("e2")).toEqual({ color: "w", type: "p" });
  expect(board(8).isAttacked("e2", "b")).toBe(false);
  expect(tasks[28].back[0].marks).toContainEqual(
    expect.objectContaining({ token: "disc", from: "c6" }),
  );
  expect(tasks[36].picture).toMatch(/^data:image/);
  expect(
    tasks[36].options.filter((o) => o.correct).map((o) => o.text.de),
  ).toEqual(["Neun"]);
  expect(tasks[43].hints).toEqual([]);
  expect(board(44).attackers("e4", "b")).toEqual(["b7"]);
  for (const [from, to] of [
    ["a6", "b7"],
    ["b3", "d5"],
    ["e4", "e3"],
    ["e4", "b7"],
  ] as const) {
    const game = board(44);
    expect(game.attackers(to, "w")).toContain(from);
    game.put(game.remove(from)!, to);
    expect(game.isAttacked(from === "e4" ? to : "e4", "b")).toBe(false);
    if (from === "a6") expect(game.board()).toEqual(board(44, "back").board());
  }
  for (const c of tasks.slice(-4)) {
    expect(c.objective).toBe("Abschluss");
    expect(c.hints).toEqual([]);
  }
  expect(board(45).attackers("e3", "b")).toEqual(["b6"]);
  for (const [n, from, to, target] of [
    [46, "d3", "c4", "e4"],
    [47, "b3", "e6", "b6"],
    [48, "b2", "b6", "b2"],
  ] as const) {
    const start = board(n),
      end = board(n, "back");
    expect(start.isAttacked(target, "b")).toBe(true);
    expect(start.attackers(to, "w")).toContain(from);
    const piece = start.remove(from)!;
    start.put(piece, to);
    expect(start.board()).toEqual(end.board());
    expect(end.isAttacked(target === from ? to : target, "b")).toBe(false);
  }
  expect(board(48).attackers("c2", "b")).toEqual(["f5"]);
});

it("scores one point in each mini-deck independently of practice stars or seat", async () => {
  const { deckCards } = await import("../src/order");
  const p = parse(
    JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")),
  );
  for (const deck of p.decks) {
    const stack = deckCards(p, deck.id);
    expect(stack[0].question.de).toContain(
      "Richtig? 1 Punkt. Falsch oder gepasst? 0.",
    );
    const play = stack.slice(2, -4).map((c) => c.editions[0]);
    expect(play.every((e) => e.points === 1)).toBe(true);
    expect(
      play.every(
        (e) => e.practiceStars && e.practiceStars >= 1 && e.practiceStars <= 5,
      ),
    ).toBe(true);
    expect(
      stack.slice(-4).every((c) => c.editions[0].practiceStars === undefined),
    ).toBe(true);
    if (deck.id === "mini-05") {
      const totals = (k: "points" | "practiceStars") =>
        [0, 1, 2].map((seat) =>
          play
            .slice(0, 15)
            .reduce((sum, e, i) => sum + (i % 3 === seat ? e[k]! : 0), 0),
        );
      expect(totals("practiceStars")).toEqual([9, 15, 17]);
      expect(totals("points")).toEqual([5, 5, 5]);
    }
  }
});

it("initializes practice stars on new mini-deck memberships only", async () => {
  const { create, newEdition } = await import("../src/model");
  expect(create("diagram", "mini-05").editions[0]).toMatchObject({
    points: 1,
    practiceStars: 1,
  });
  expect(newEdition("mini-05", "choice", "Abschluss")).toEqual({
    deck: "mini-05",
    level: 1,
    points: 1,
  });
  expect(newEdition("mini-05", "rules")).toEqual({ deck: "mini-05", level: 1 });
  expect(newEdition("basics", "choice")).toEqual({
    deck: "basics",
    level: 1,
    points: 1,
  });
});

it("plays Deck 06 from two targets to a combination with an independent reply", async () => {
  const { deckCards } = await import("../src/order");
  const project = parse(JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")));
  const stack = deckCards(project, "mini-06");
  expect(stack[26].kind).toBe("creative");
  const tasks = stack.filter(c => !["creative", "rules"].includes(c.kind));
  const card = (n: number) => tasks[n - 1];
  const board = (n: number, back = false, i = 0) =>
    new Chess((back ? card(n).back : card(n).front)[i].fen, { skipValidation: true });
  for (const n of [1, 5, 8, 9, 10, 11]) {
    const b = card(n).front[0];
    expect(b.cutout).toBe(5);
    expect(b.coordinates).toBe(false);
    expect(b.marks.some(m => m.role === "focus" && m.to)).toBe(true);
  }
  expect(board(5).attackers("c3", "b")).toEqual([]);
  expect(board(6).attackers("c3", "b")).toEqual(["d4"]);
  expect(board(6, true).get("c3")).toMatchObject({ type: "p", color: "b" });
  expect(board(14).moves()).not.toContain("Nc5");
  expect(board(16).moves()).toContain("Re5");
  expect(board(26, true).attackers("d1", "w")).toEqual(["e2"]);
  expect(board(30, true).attackers("f5", "w")).toContain("f1");
  expect(board(31).attackers("d1", "b")).toContain("d4");
  expect(board(31).attackers("g4", "b")).toContain("d4");
  expect(board(31).attackers("d1", "w")).toContain("c2");
  expect(board(31).attackers("g4", "w")).toContain("h3");
  expect(board(32).attackers("g4", "b")).toContain("d4");
  expect(board(32, true).attackers("g4", "b")).toEqual([]);
  expect(board(35, true).attackers("f1", "b")).toEqual(["f8"]);
  expect(board(35, true).attackers("f1", "w")).toEqual([]);
  for (const i of [0, 1]) {
    const position = board(36, true, i);
    expect(position.attackers("a8", "w")).toContain("a1");
    expect(position.attackers("a1", "w")).toEqual(i ? ["c2"] : []);
  }

  const play = (n: number, ...moves: string[]) => {
    const game = new Chess(card(n).front[0].fen);
    for (const move of moves) game.move(move);
    expect(game.fen().split(" ").slice(0, 2), String(n)).toEqual(
      card(n).back[0].fen.split(" ").slice(0, 2),
    );
  };
  play(37, "Nd6+");
  play(38, "Kd8");
  play(39, "Nxb7+");
  expect(board(39, true).isInsufficientMaterial()).toBe(false);
  for (const n of [37, 38])
    expect(card(n).back[0].fen).toBe(card(n + 1).front[0].fen);
  for (const n of [39, 40])
    expect(card(n).explanation.de).toContain("Ich ziehe. Du ziehst. Was kann ich jetzt?");
  expect(card(42).visual?.type).toBe("matching");
  play(44, "Ne6+");
  expect(board(44, true).attackers("g7", "w")).toContain("e6");
  play(47, "Kd5", "Rxh4");
  play(48, "Bd4+", "Kd5", "Rxe8");
  const final = new Chess(card(48).front[0].fen);
  const checks = final.moves({ verbose: true }).filter(m => m.san.endsWith("+"));
  expect(checks.length).toBeGreaterThan(1);
  for (const move of checks) {
    expect(move.from).toBe("e3");
    const game = new Chess(final.fen());
    game.move(move.san);
    game.move("Kd5");
    expect(game.move("Rxe8").captured).toBe("q");
  }
});

it("teaches Deck 07 rescues, mate and a forced reply before the four new positions", async () => {
  const { deckCards } = await import("../src/order");
  const p = parse(JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")));
  const tactics = deckCards(p, "mini-06");
  expect(JSON.stringify(tactics)).not.toMatch(/Glocke|Kling!/i);
  expect(tactics[2].answer.de).toContain("[correct|beide Türme]");
  expect(tactics[2].explanation.de).toMatch(/greift beide gleichzeitig an.*Gabel/);
  expect(tactics[3].hints[0].de).toMatch(/schlagen.*greift/);
  const stack = deckCards(p, "mini-07");
  expect(stack[26].kind).toBe("creative");
  const cards = stack.filter(c => !["rules", "creative"].includes(c.kind));
  const card = (n: number) => cards[n - 1];
  const front = (n: number, i = 0) => new Chess(card(n).front[i].fen);
  const back = (n: number) => new Chess(card(n).back[0].fen);
  const checkMove = (n: number, san: string) => {
    const game = front(n);
    game.move(san, { strict: true });
    expect(game.fen().split(" ").slice(0, 2), String(n)).toEqual(
      back(n).fen().split(" ").slice(0, 2),
    );
  };
  for (let n = 1; n <= 4; n++) {
    expect(card(n).front[0].cutout).toBe(5);
    expect(front(n).isCheck()).toBe(true);
    if (n > 1) expect(back(n).isCheck()).toBe(false);
  }
  checkMove(2, "Kb1");
  checkMove(3, "Kxa2");
  checkMove(4, "Ra2");
  expect(front(5).isCheckmate()).toBe(true);
  expect(front(6).moves()).toEqual(["Kxg7"]);
  expect(front(7).isStalemate()).toBe(true);
  expect(front(8).isStalemate()).toBe(true);
  expect(front(8, 1).isCheckmate()).toBe(true);
  for (const n of [9, 10, 11, 12, 13, 17, 18, 21, 27, 40])
    expect(back(n).isCheckmate(), String(n)).toBe(true);
  expect(front(14).moves().filter(m => m.endsWith("#")).sort()).toEqual(["Rd8#", "Rf8#"]);
  expect(front(17).fen()).toBe(back(13).fen());
  expect(card(17).front[0].orientation).toBe("black");
  checkMove(18, "Rf1#");
  checkMove(21, "Nf2#");
  checkMove(25, "Rc1+");
  checkMove(26, "Rxc1");
  checkMove(27, "Rxc1#");
  for (const n of [25, 26]) expect(back(n).fen()).toBe(front(n + 1).fen());
  for (const n of [26, 29, 34, 37, 44]) {
    const moves = front(n).moves();
    expect(moves, String(n)).toHaveLength(1);
    checkMove(n, moves[0]);
  }
  expect(front(35).moves()).toEqual(["Rxc2"]);
  expect(front(35, 1).isCheckmate()).toBe(true);
  checkMove(40, "Bg5#");
  expect(front(41).isCheckmate()).toBe(true);
  expect(front(41, 1).moves()).toEqual(["Kh7"]);
  checkMove(42, "Nxa2");
  expect(card(43).visual?.type).toBe("matching");
  expect(cards.slice(-4).map(c => c.front[0].orientation)).toEqual([
    "white", "black", "black", "white",
  ]);
});

it("plays the opening, pawn escort and second rook route before new transfers", async () => {
  const { deckCards } = await import("../src/order");
  const project = parse(JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8")));
  const tasks = (id: string, count: number) => {
    const stack = deckCards(project, id);
    expect(stack[count / 2 + 2].kind).toBe("creative");
    const rows = stack.filter(c => !["rules", "creative"].includes(c.kind));
    expect(rows.filter(c => c.kind === "diagram" && c.solutionVisual)).toEqual([]);
    expect(rows).toHaveLength(count);
    const seen = new Set<string>();
    for (const [i, c] of rows.entries()) {
      if (i >= count - 4) {
        expect(c.front).toHaveLength(1);
        expect(c.front[0].marks).toEqual([]);
        expect(c.hints).toEqual([]);
        expect(seen.has(c.front[0].fen.split(" ")[0]), c.id).toBe(false);
      }
      for (const b of c.front) seen.add(b.fen.split(" ")[0]);
    }
    return (n: number) => rows[n - 1];
  };
  const open = tasks("mini-08", 32);
  const end = tasks("mini-09", 40);
  const plan = tasks("mini-10", 40);
  const play = (c: ReturnType<typeof open>, ...moves: string[]) => {
    const g = new Chess(c.front[0].fen, { skipValidation: true });
    for (const move of moves) g.move(move);
    expect(g.fen().split(" ").slice(0, 2), c.id)
      .toEqual(c.back[0].fen.split(" ").slice(0, 2));
    return g;
  };
  play(open(14), "O-O");
  expect(open(15).front.map(b => new Chess(b.fen).moves().includes("O-O"))).toEqual([true, false]);
  for (const n of [17, 18, 19, 20, 21])
    expect(open(n).back[0].fen.split(" ").slice(0, 2))
      .toEqual(open(n + 1).front[0].fen.split(" ").slice(0, 2));
  play(open(18), "Nc6");
  play(open(19), "Bc4");
  play(open(21), "g6");
  const queen = play(open(22), "Qf3");
  expect(queen.isAttacked("f3", "b")).toBe(false);
  expect(play(open(24), "Qxf7#").isCheckmate()).toBe(true);
  expect(new Chess(open(31).front[0].fen).moves()).not.toContain("O-O");
  expect(play(open(32), "Bb5").attackers("c6", "w")).toContain("b5");
  play(end(13), "Kd8");
  const king = play(end(14), "Kf7");
  king.move("Kd7");
  expect(king.fen().split(" ")[0]).toBe(end(15).front[0].fen.split(" ")[0]);
  expect(play(end(15), "e6+").attackers("e6", "w")).toContain("f7");
  play(end(17), "a6", "Kd6");
  expect(new Chess(end(5).front[0].fen).get("e6")).toMatchObject({ type: "p", color: "b" });
  const knight = play(end(20), "c8=N+");
  expect(knight.isCheck()).toBe(true);
  expect(knight.isInsufficientMaterial()).toBe(true);
  expect(end(20).explanation.de).toContain("remis");
  expect(end(33).front.map(b => new Chess(b.fen).isStalemate())).toEqual([false, true]);
  expect(play(end(39), "Rh8#").isCheckmate()).toBe(true);
  expect(new Chess(end(40).front[0].fen).isStalemate()).toBe(true);
  for (let i = 1; i <= 4; i++) expect(plan(i).front[0].cutout).toBe(5);
  play(plan(1), "Ra4");
  play(plan(2), "Bxa4");
  expect(play(plan(3), "Re1").isAttacked("e1", "b")).toBe(false);
  play(plan(6), "Qxe8");
  expect(new Chess(plan(7).front[0].fen, { skipValidation: true }).attackers("e8", "b")).toContain("b5");
  play(plan(34), "Nf3");
  play(plan(35), "Nc6");
  play(plan(39), "Nd5", "exd5");
  const rook = play(plan(40), "Rh1");
  expect(rook.isAttacked("a7", "b")).toBe(true);
  expect(rook.isAttacked("h1", "b")).toBe(false);
});
