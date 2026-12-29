import { test, expect, vi } from "vitest";
import { Chess } from "chess.js";
import { activity, paths } from "../coach/lessons.js";
import { solve } from "../coach/validate.js";
import {
  presets,
  configure,
  policy,
  presetTitle,
  visible,
} from "../coach/policy.js";
import { protect } from "../coach/consequences.js";
import {
  repertoire,
  openingChoices,
  bookReply,
  positionKey,
} from "../coach/opening.js";
import { newLearner, decode, imported, migration } from "../coach/library.js";
import {
  version,
  revision,
  batch,
  profile,
  diagnose,
  practiceItem,
  schedule,
  repeat,
  due,
  removeReport,
  commitReport,
  validateItem,
} from "../coach/evidence.js";
const start = new Chess().fen();
const options = configure({
  level: "1",
  mode: "free",
  topic: "mixed",
  stage: "1",
  length: "0",
  frequency: "3",
  pace: "100",
  pause: "0",
  clock: "0",
  motion: "0",
});
const game = {
  id: "test",
  started: 1,
  date: 2,
  options,
  player: "w",
  root: start,
  moves: ["f2f3", "e7e5", "g2g4", "d8h4"],
  aid: [],
  events: [],
  errors: 0,
  help: 0,
  elapsed: 1,
  version,
  revision,
};
test("assistance rules and feedback release preserve independent strength", () => {
  for (const preset of Object.keys(presets)) {
    const o = configure({ ...options, ...presets[preset], preset, level: "3" });
    expect(o.level).toBe("3");
    expect(presetTitle(o)).not.toBe("Individuell");
  }
  const state = {
    options: configure({
      ...options,
      preset: "check",
      warning: "1",
      help: "manual",
      timing: "now",
    }),
  };
  expect(policy(state)).toMatchObject({
    hints: false,
    warning: false,
    branch: false,
    undo: false,
    threats: false,
    arrows: false,
  });
  state.options = configure({ ...options, timing: "reply" });
  state.events = [{ color: "w" }];
  state.player = "w";
  expect(visible(state, 0, 1)).toBe(false);
  expect(visible(state, 0, 2)).toBe(true);
  state.options.timing = "end";
  expect(visible(state, 0, 2)).toBe(false);
  expect(presetTitle(state.options)).toBe("Individuell");
  state.done = true;
  expect(visible(state, 0, 2)).toBe(true);
});
test("serious warnings need a concrete avoidable consequence", () => {
  expect(protect(start, ["f2f3", "e7e5"], "g2g4")).toMatchObject({
    kind: "mate",
    reply: "d8h4",
  });
  expect(protect(start, [], "a2a3")).toBeNull();
  expect(protect("6k1/8/8/8/7r/8/8/3Q2K1 w - - 0 1", [], "d1d4")?.kind).toBe(
    "loss",
  );
  expect(protect("6k1/P7/8/8/8/8/8/6K1 w - - 0 1", [], "a7a8q")).toBeNull();
});
test("legal branches, transpositions, curated deviation and depth", () => {
  const book = repertoire(
    "1. Nf3 d5 2. d4 Nf6 *\n\n1. d4 d5 (1... Nf6) 2. Nf3 e6 *",
  );
  const b = new Chess();
  b.move("d4");
  const o = { opening: "follow", depth: "8" };
  expect(openingChoices(o, book, b.fen(), 1)).toContain("g8f6");
  b.move("d5");
  b.move("Nf3");
  expect(book.graph[positionKey(b.fen())].sort()).toEqual(["e7e6", "g8f6"]);
  expect(bookReply({ ...o, depth: "3" }, book, b.fen(), 3)).toBeUndefined();
  const g = new Chess();
  g.move("e4");
  expect(
    bookReply(
      { opening: "deviate", depth: "8", deviations: "1" },
      repertoire("1. e4 e5 *"),
      g.fen(),
      1,
      () => 0,
    ),
  ).toBe("c7c5");
  expect(() => repertoire("1. e4 e5 (1... e4) *")).toThrow();
});
for (const kind of [...paths.defense, "win"])
  test(
    "both perspectives and defences · " + kind,
    () => {
      for (const side of ["w", "b"])
        for (const stage of ["0", "1", "2", "3"]) {
          const task = activity(kind, side, stage),
            g = new Chess(task.fen),
            result = solve(task);
          const other = g
            .board()
            .flat()
            .find((p) => p?.type === "k" && p.color !== side);
          expect(g.isAttacked(other.square, side)).toBe(false);
          expect(result.moves.length, task.id).toBeGreaterThan(0);
          if (["unpin", "savePiece", "stopFork", "defend"].includes(kind)) {
            expect(Object.keys(result.failures).length).toBeGreaterThan(0);
            for (const m of Object.keys(result.failures))
              expect(result.moves).not.toContain(m);
          }
          if (kind === "hold" || kind === "win") {
            expect(result.complete).toEqual([]);
            const first = result.moves[0];
            if (kind === "win") expect(result.proven).toBe(true);
            for (const r of solve(task, [first]).moves) {
              const last = solve(task, [first, r]).complete;
              expect(last.length).toBeGreaterThan(0);
              for (const m of last) {
                const game = new Chess(task.fen);
                for (const move of [first, r, m]) game.move(move);
                expect(
                  kind === "win" ? game.isCheckmate() : game.isDraw(),
                ).toBe(true);
              }
            }
          }
        }
    },
    15000,
  );
test("reports are idempotent and interrupted jobs never enter summaries", () => {
  const data = newLearner("Ada");
  const r = batch(game);
  expect(r.observations.find((x) => x.kind === "defend")?.outcome).toBe("miss");
  data.jobs.push({ ...game, offset: 2 });
  expect(data.summary).toEqual([]);
  commitReport(data, r);
  commitReport(data, r);
  expect(data.reports).toHaveLength(1);
  expect(data.summary.find((x) => x.kind === "defend").total).toBe(1);
  expect(validateItem(data.items.find((i) => i.kind === "defend"))).toBe(true);
  expect(profile([{ ...r, version: 0 }])).toEqual([]);
  const obs = r.observations.find((o) => o.kind === "defend");
  const history = [
    r,
    {
      ...r,
      id: "2",
      date: 4,
      observations: [{ ...obs, id: "b", gameId: "2" }],
    },
  ];
  expect(profile(history)[0].advice).toContain("Wiederholt");
  for (const id of ["3", "4"])
    history.push({
      ...r,
      id,
      date: 5,
      observations: [
        {
          ...obs,
          id,
          gameId: id,
          fen: id === "3" ? start : obs.fen,
          outcome: "success",
        },
      ],
    });
  expect(profile(history)[0].advice).toContain("Fortschritt");
  removeReport(data, game.id);
  expect(data.summary).toEqual([]);
  expect(data.items).toEqual([]);
});
test("queue uses completed attempts and protects old revisions", () => {
  const item = practiceItem("A", activity("fork", "w").fen, "fork", 1);
  const memory = schedule([item]);
  repeat(item, { id: "a", success: true, date: 50, assisted: true }, memory);
  expect(due([item], 51)).toHaveLength(1);
  repeat(item, { id: "b", success: true, date: 70, assisted: false }, memory);
  expect(due([item], 71)).toHaveLength(0);
  expect(due([item], 70 + 86400000)).toHaveLength(1);
  item.revision--;
  expect(due([item])).toHaveLength(0);
  expect(item.attempts).toHaveLength(2);
});
test("profile backup recomputes evidence, rejects conflicts, preserves legacy history", () => {
  const l = newLearner("A");
  l.reports.push(diagnose(game));
  const dump = () => decode(JSON.stringify({ ...l, schema: 2 }));
  const clone = imported(dump());
  expect(clone.id).not.toBe(l.id);
  expect(clone.jobs).toHaveLength(1);
  expect(clone.summary).toHaveLength(0);
  expect(imported(dump(), clone).jobs).toHaveLength(1);
  l.reports[0].moves = ["e2e5"];
  expect(dump).toThrow();
  const storage = new Map([
    ["chessclue.coach.v1.history", '["Alt"]'],
    ["chessclue.academy.progress.v1", "preserved"],
  ]);
  vi.stubGlobal("localStorage", { getItem: (k) => storage.get(k) });
  try {
    expect(migration().history).toEqual(["Alt"]);
    expect(storage.size).toBe(2);
  } finally {
    vi.unstubAllGlobals();
  }
});
import { openingObjective } from "../coach/validate.js";
import { removeItem } from "../coach/evidence.js";
test("losing captures on a fork target and assisted follow-ups are distinguished", () => {
  const sample = {
    ...game,
    root: "r3k3/1b6/8/1N6/8/8/5PPP/Q5K1 w - - 0 1",
    moves: ["b5c7", "e8d7", "a1a8", "b7a8"],
  };
  expect(
    diagnose(sample).observations.find((o) => o.kind === "fork").outcome,
  ).toBe("miss");
  const assisted = diagnose({
    ...sample,
    root: activity("fork", "w", "0").fen,
    moves: ["b5c7", "e8d7", "c7a8"],
    aid: [{ kind: "hint", ply: 2 }],
  });
  expect(profile([assisted]).find((x) => x.kind === "fork")).toMatchObject({
    independent: 0,
    assisted: 1,
  });
  expect(openingObjective("threat", start)).toEqual([]);
  for (const side of ["w", "b"])
    for (const stage of ["0", "1", "2", "3"])
      expect(
        openingObjective("threat", activity("threat", side, stage).fen).length,
      ).toBeGreaterThan(0);
});
test("bookmark and detached active attempts round trip, stale versions never alias", () => {
  const d = newLearner("B");
  const entry = practiceItem("game", activity("fork", "w").fen, "fork", 5);
  const active = {
    ...game,
    id: "pending",
    kind: "fork",
    itemId: entry.id,
    options: { ...options, mode: "tactics", topic: "fork" },
    root: entry.fen,
    moves: [],
  };
  delete active.date;
  d.active = active;
  const dump = () => decode(JSON.stringify({ ...d, schema: 2 }));
  const bookmark = practiceItem("b", start, null, 4);
  d.items = [entry, bookmark];
  expect(dump().items[1].status).toBe("bookmark");
  const initial = dump();
  removeItem(d, entry.id);
  expect(dump().active.itemId).toBeUndefined();
  d.items.push(entry);
  d.active.itemId = entry.id;
  removeReport(d, "game");
  expect(dump().active.itemId).toBeUndefined();
  d.active.version--;
  expect(dump().active.version).toBe(version - 1);
  expect(entry.id).toContain("|" + version + "|" + revision);
  d.active = null;
  d.attempts.push({
    id: "pending",
    success: true,
    date: 1,
    assisted: false,
    version,
    revision,
  });
  expect(() => imported(initial, d)).toThrow(/abgeschlossen/);
});
test("history merge preserves repeated attempts and detects evidence conflicts", () => {
  const d = newLearner("B");
  d.history = ["Gut", "Gut"];
  d.reports = [diagnose(game)];
  const clone = imported(d);
  expect(imported(d, clone).history).toEqual(["Gut", "Gut"]);
  d.reports[0] = { ...d.reports[0], player: "b" };
  expect(() => imported(d, clone)).toThrow(/Partiekonflikt/);
});

import { coachXp } from "../src/learning/coachXp.ts";
test("Coach XP reward independent challenges once per objective and position", () => {
  const win = {
    kind: "mate",
    position: activity("mate", "w", "0").fen,
    success: true,
    assisted: false,
    help: 0,
    aid: [],
  };
  const others = [
    { ...win, success: false },
    { ...win, assisted: true },
    { ...win, help: 1 },
    { ...win, aid: [{ kind: "hint" }] },
    { ...win, position: undefined },
  ];
  expect(coachXp(others)).toBe(0);
  expect(
    coachXp([
      ...others,
      win,
      win,
      {
        ...win,
        position: win.position.split(" ").slice(0, 4).join(" ") + " 3 12",
      },
    ]),
  ).toBe(5);
  expect(
    coachXp([win, { ...win, position: activity("mate", "w", "1").fen }]),
  ).toBe(10);
});

import { overview, ownMoves, rank, suggestions, takeaways } from "../coach/report.js";
test("Report dashboard counts the learner's moves, current games and verified outcomes", () => {
  const row = {
    ...activity("mate", "w"),
    root: new Chess().fen(),
    moves: ["e2e4", "e7e5", "g1f3"],
    player: "w",
    version: 2,
    revision: 2,
  };
  expect(ownMoves(row)).toBe(2);
  expect(ownMoves({ ...row, player: "b" })).toBe(1);
  const black = { ...row, player: "b", root: row.root.replace(" w ", " b ") };
  expect(ownMoves(black)).toBe(2);
  expect(
    overview(
      [row, black, { ...row, version: 1 }],
      [{ total: 4, independent: 1, assisted: 1, misses: 2 }],
    ),
  ).toEqual({
    games: 2,
    stale: 1,
    moves: 4,
    all: 6,
    total: 4,
    outcomes: [1, 1, 2],
  });
});

import { gameFacts, describeMoment } from "../coach/cockpit.js";
import { gameProgress } from "../coach/progress.js";
test("Minimum ten keeps the game live and accepts terminal games, not early stops", () => {
  expect(gameProgress("10", 9)).toMatchObject({
    pause: true,
    ready: false,
    autoFinish: false,
  });
  for (const n of [10, 11, 20, 45])
    expect(gameProgress("10", n)).toMatchObject({
      pause: false,
      ready: true,
      autoFinish: false,
    });
  expect(gameProgress("10", 2, true)).toMatchObject({
    ready: true,
    autoFinish: false,
  });
  expect(gameProgress("20", 20).autoFinish).toBe(true);
  expect(gameProgress("0", 15).ready).toBe(false);
  const learner = newLearner("Test");
  const g = new Chess();
  for (const m of "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 Nc3 O-O Be3 Bb6 Qd2 h6 a3 a6 b4 Ba7 Nd5".split(
    " ",
  ))
    g.move(m);
  const sample = {
    ...game,
    options: { ...options, length: "10" },
    moves: g.history({ verbose: true }).map((m) => m.lan),
  };
  learner.reports = [sample];
  const read = () => decode(JSON.stringify({ ...learner, schema: 2 }));
  expect(read().reports[0].moves).toHaveLength(21);
  sample.moves = sample.moves.slice(0, 18);
  expect(read).toThrow("Keine vollständige Partie");
});
test("Cockpit derives results and own statistics from replay without inferring wins", () => {
  const r = diagnose(game);
  expect(gameFacts(r)).toMatchObject({
    own: 2,
    checks: 0,
    captures: 0,
    result: expect.stringMatching(/Schwarz gewinnt/),
  });
  expect(gameFacts({ ...r, player: "b", observations: [] })).toMatchObject({
    own: 2,
    checks: 1,
    castle: false,
  });
  const open = gameFacts({
    ...r,
    observations: [],
    moves: game.moves.slice(0, 3),
  });
  expect(open.result).toContain("kein Spielergebnis");
  expect(open.stats.total).toBe(0);
});
test("Cockpit describes the verified fork with its moving piece and target", () => {
  const sample = diagnose({
    ...game,
    root: activity("fork", "w", "0").fen,
    moves: ["b5c7", "e8d7", "c7a8"],
  });
  const o = sample.observations.find((x) => x.kind === "fork");
  expect(describeMoment(o)).toMatch(/Springer von b5 nach c7.*a8/);
});
test("collection ranks and distinct practice suggestions preserve evidence", () => {
  expect([0,10,15,40,80,95].map(x => rank(x).title)).toEqual(["Brettentdecker","Brettentdecker","Zugfinder","Taktikspürnase","Schachforscher","Schachforscher"]);
  const evidence = [{kind:"mate",total:1}];
  const cards = suggestions(evidence);
  expect(cards.map(x=>x.kind)).toEqual(["mate","centre","loose"]);
  expect(evidence).toHaveLength(1);
  expect(cards.slice(1).every(x=>x.tip && !x.total)).toBe(true);
});

test("two profile sentences respect help, misses and recovery", () => {
  const title = kind => kind;
  const mate = {kind:"Matt", total:3, independent:2, assisted:0, misses:1, rank:4};
  const fork = {kind:"Gabel", total:2, independent:0, assisted:0, misses:2, rank:0};
  expect(takeaways([], title)[0]).toContain("zu wenige");
  const [strength, focus] = takeaways([fork,mate],title);
  expect(strength).toMatch(/Matt.*2 von 3.*selbstständig/);
  expect(focus).toMatch(/Gabel.*2 von 2.*verpasst/);
  expect(takeaways([mate],title)[1]).toContain("verbessert");
  const clean = {...fork,rank:3,independent:2,misses:0};
  expect(takeaways([clean,mate],title)[1]).toMatch(/Gabel.*2 von 2/);
  expect(takeaways([fork],title)[0]).toContain("noch keine");
  const help = {...fork, assisted:2, misses:0, rank:2};
  expect(takeaways([help],title)[0]).toContain("mit Hilfe");
  expect(takeaways([help],title)[1]).toContain("ohne Hilfe");
});

test("analysis saves survive backup separately from coach play", () => {
  const d = newLearner("Test");
  d.active = {...game, moves:["d2d4"]};
  const dump = () => decode(JSON.stringify({...d, schema:2}));
  delete d.analysisGame;
  expect(dump().active.moves).toEqual(["d2d4"]);
  d.analysisGame = {...game,id:"analysis",moves:["e2e4"],options:{...options,mode:"guided",length:"10"}};
  const copy = imported(dump());
  expect(copy.active.moves).toEqual(["d2d4"]);
  expect(copy.analysisGame.moves).toEqual(["e2e4"]);
  d.analysisGame.moves = ["d2d4"];
  expect(() => imported(dump(), copy)).toThrow();
  d.analysisGame.id = d.active.id;
  expect(dump).toThrow();
  d.analysisGame.id = "analysis";
  d.analysisGame.moves = ["d2d5"];
  expect(dump).toThrow();
});
