import { Chess } from "chess.js";
import { blank, remember, priority } from "../src/learning/recall.ts";
import { activity, modeFor, paths } from "./lessons.js";
import { tactics, follow } from "./tactics.js";
import { solve, openingObjective } from "./validate.js";
import { consequence } from "./consequences.js";
export const version = 2;
export const revision = 2;
export const current = (row) =>
  row.version === version && row.revision === revision;
export function replay(root, moves) {
  const game = new Chess(root);
  for (const m of moves) {
    if (game.isGameOver() || game.move(m).lan !== m)
      throw Error("Ungültige Zugfolge");
  }
  return game;
}
export function snapshot(state) {
  const {
    game,
    id,
    player,
    options,
    aid,
    errors,
    elapsed,
    events,
    task,
    itemId,
    target,
    started,
    book,
    help,
  } = state;
  const moves = game.history({ verbose: true });
  return {
    id,
    player,
    options,
    aid,
    errors,
    elapsed,
    events,
    itemId,
    target,
    started,
    help,
    bookId: book?.id,
    kind: task?.kind,
    root: moves[0]?.before || game.fen(),
    moves: moves.map((m) => m.lan),
    version,
    revision,
  };
}
export function hydrate(row) {
  const game = replay(row.root, row.moves);
  const task = row.kind
    ? { ...activity(row.kind, row.player, row.options.stage), fen: row.root }
    : null;
  return { ...row, game, task };
}
export function profile(reports) {
  const topics = new Map(),
    seen = new Set();
  for (const report of [...reports]
    .filter(current)
    .sort((a, b) => a.date - b.date)) {
    for (const obs of report.observations) {
      if (
        seen.has(obs.id) ||
        !current(obs) ||
        obs.confidence !== "verified" ||
        obs.outcome === "incomplete"
      )
        continue;
      seen.add(obs.id);
      const list = topics.get(obs.kind) || [];
      list.push(obs);
      topics.set(obs.kind, list);
    }
  }
  return [...topics]
    .map(([kind, list]) => {
      const misses = list.filter((x) => x.outcome === "miss");
      const wins = list.filter(
        (x) => x.outcome === "success" && !x.assistance.length,
      );
      const assisted = list.length - misses.length - wins.length;
      const lastMiss = list.findLastIndex((x) => x.outcome === "miss");
      const improved =
        lastMiss >= 0 &&
        new Set(
          list
            .slice(lastMiss + 1)
            .filter((x) => !x.assistance.length)
            .map((x) => x.fen.split(" ")[0]),
        ).size >= 2;
      const recurring =
        new Set(
          list
            .slice(-5)
            .filter((x) => x.outcome === "miss")
            .map((x) => x.gameId),
        ).size >= 2;
      return {
        kind,
        total: list.length,
        independent: wins.length,
        assisted,
        misses: misses.length,
        advice: improved
          ? "Fortschritt · weiter festigen"
          : recurring
            ? "Wiederholt verpasst · gezielt üben"
            : list.at(-1).assistance.length
              ? "Ohne Hilfe ausprobieren"
              : misses.length
                ? "Noch einmal üben"
                : "Mit einer neuen Stellung festigen",
        rank: improved
          ? 4
          : recurring
            ? 0
            : misses.length
              ? 1
              : assisted
                ? 2
                : 3,
      };
    })
    .sort((a, b) => a.rank - b.rank);
}
export function practiceItem(gameId, fen, kind, date, stage = "1") {
  kind ??= undefined;
  const side = fen.split(" ")[1];
  return {
    id: [gameId, fen, kind || "bookmark", version, revision].join("|"),
    gameId,
    fen,
    kind,
    stage,
    date,
    due: date,
    version,
    revision,
    objective: kind ? activity(kind, side, stage).objectiveId : "",
    policy: kind || "analysis",
    status: kind ? "ready" : "bookmark",
    attempts: [],
  };
}
export function schedule(items) {
  const memory = blank();
  const attempts = items
    .flatMap((item) => item.attempts.map((a) => ({ ...a, item: item.id })))
    .sort((a, b) => a.date - b.date);
  for (const a of attempts) remember(memory, a.item, a.success && !a.assisted);
  return memory;
}
export function repeat(item, result, memory) {
  if (item.attempts.some((a) => a.id === result.id)) return;
  item.attempts.push(result);
  const ok = result.success && !result.assisted;
  remember(memory, item.id, ok);
  item.due =
    result.date +
    (ok ? [1, 3, 7, 14, 30][memory.cards[item.id].streak - 1] * 86400000 : 0);
}
export function due(items, now = Date.now()) {
  const memory = schedule(items);
  return items
    .filter((x) => current(x) && x.status === "ready" && x.due <= now)
    .sort(
      (a, b) =>
        priority(memory, a.id) - priority(memory, b.id) || a.due - b.due,
    );
}
export function queueFrom(report) {
  return report.observations
    .filter(
      (o) => o.outcome === "miss" && o.confidence === "verified" && o.practice,
    )
    .map((o) => practiceItem(report.id, o.fen, o.kind, report.date, o.stage));
}
export function commitReport(data, report) {
  const previous = data.reports.find((r) => r.id === report.id);
  if (previous && current(previous)) return;
  if (previous) data.archived.push(previous);
  data.reports = data.reports.filter((r) => r.id !== report.id).concat(report);
  for (const item of queueFrom(report))
    if (!data.items.some((x) => x.id === item.id)) data.items.push(item);
  data.summary = profile(data.reports);
}
export function removeItem(data, id) {
  if (data.active?.itemId === id) delete data.active.itemId;
  data.items = data.items.filter((x) => x.id !== id);
}
export function removeReport(data, id) {
  for (const key of ["reports", "archived", "jobs"])
    data[key] = data[key].filter((r) => r.id !== id);
  data.items = data.items.filter((x) => x.gameId !== id || x.attempts.length);
  if (
    data.active?.itemId &&
    !data.items.some((x) => x.id === data.active.itemId)
  )
    delete data.active.itemId;
  for (const item of data.items) if (item.gameId === id) item.gameId = null;
  data.summary = profile(data.reports);
}
// A generated goal must be demonstrable from this exact position.
export function derive(fen) {
  const g = new Chess(fen);
  if (g.isGameOver()) return null;
  const choices = tactics(fen);
  if (choices.length)
    return choices.find((x) => x.id === "mate")?.id || choices[0].id;
  if (g.inCheck()) return "checkReply";
  return null;
}
export function validateItem({ fen, kind, stage }) {
  if (!kind || !modeFor(kind)) return false;
  const g = new Chess(fen),
    task = activity(kind, g.turn(), stage);
  if (task.fen !== fen) {
    if (g.isGameOver()) return false;
    if (
      [
        "hold",
        "stopFork",
        "unpin",
        "draw",
        "status",
        "recognise",
        "opposition",
        "win",
        "queenMate",
        "two",
        "supported",
        "back",
        "rook",
        "stale",
        "race",
        "support",
      ].includes(kind)
    )
      return false;
    if (["savePiece", "defend"].includes(kind)) {
      const legal = g.moves({ verbose: true });
      if (
        !legal.some((m) =>
          kind === "defend"
            ? consequence(m)?.kind === "mate"
            : consequence(m, 1),
        )
      )
        return false;
    } else if (paths.opening.includes(kind)) {
      if (+fen.split(" ")[5] > 15) return false;
    } else if (kind !== "checkReply" && !tactics(fen, kind, true).length)
      return false;
  }
  return (
    (paths.opening.includes(kind)
      ? openingObjective(kind, fen)
      : solve({ ...task, fen }).moves
    ).length > 0
  );
}
export function diagnose(row, offset = 0, limit = Infinity) {
  const g = new Chess(row.root),
    observations = [];
  function record(
    i,
    m,
    kind,
    outcome,
    proof,
    practice = true,
    confidence = "verified",
  ) {
    const task = activity(kind, row.player);
    const id = [row.id, i, kind].join("/");
    if (observations.some((o) => o.id === id)) return;
    observations.push({
      id,
      gameId: row.id,
      date: row.date,
      kind,
      objective: task.objectiveId,
      ply: i,
      fen: m.before,
      move: m.lan,
      level: row.options.level,
      settings: row.options,
      assistance: row.aid.filter(
        (a) =>
          a.ply === i ||
          (["fork", "skewer", "discovery"].includes(kind) &&
            a.ply === i + 2 &&
            outcome === "success"),
      ),
      version,
      revision,
      outcome,
      confidence,
      proof,
      practice,
    });
  }
  for (const [i, code] of row.moves.entries()) {
    if (i >= offset + limit) break;
    const m = g.move(code);
    if (i < offset || m.color !== row.player) continue;
    const before = new Chess(m.before);
    const results = tactics(m.before);
    const chosen = results.find((t) => t.move === m.lan);
    const focus = row.target || row.options.topic;
    const best =
      results.find((t) => t.id === "mate") ||
      chosen ||
      results.find((t) => t.id === focus) ||
      results[0];
    if (best && !g.isDraw()) {
      let outcome = chosen?.id === best.id ? "success" : "miss";
      if (
        chosen?.id === best.id &&
        ["fork", "skewer", "discovery"].includes(chosen.id)
      ) {
        const capture = row.moves[i + 2];
        if (!capture) outcome = "incomplete";
        else {
          const position = replay(m.after, [row.moves[i + 1]]);
          const valid = follow(position.fen(), chosen.target).includes(capture);
          position.move(capture);
          outcome = valid || position.isCheckmate() ? "success" : "miss";
        }
      }
      record(
        i,
        m,
        best.id,
        outcome,
        best.move + (best.target ? " → " + best.target : ""),
      );
    }
    if (before.inCheck()) record(i, m, "checkReply", "success", m.san);
    if (!before.inCheck() && !g.isGameOver()) {
      const threats = m.before.split(" ");
      threats[1] = g.turn();
      threats[3] = "-";
      const nullGame = new Chess(threats.join(" "));
      const mate = nullGame.moves().find((r) => r.endsWith("#"));
      if (mate && !g.moves().some((r) => r.endsWith("#")))
        record(
          i,
          m,
          "defend",
          "success",
          "Mattdrohung " + mate + " verhindert.",
        );
    }
    if (!g.isGameOver()) {
      const problem = consequence(m);
      if (problem) {
        const kind = problem.kind === "mate" ? "defend" : "savePiece";
        if (
          before
            .moves({ verbose: true })
            .some((x) => !consequence(x, kind === "defend" ? 100 : 1))
        )
          record(i, m, kind, "miss", problem.text);
      }
    }
    if (
      paths.opening.includes(focus) &&
      i < +row.options.depth &&
      +m.before.split(" ")[5] <= 15
    ) {
      const options = openingObjective(focus, m.before);
      if (options.length) {
        const match = options.includes(code);
        if (match || consequence(m))
          record(
            i,
            m,
            focus,
            match ? "success" : "miss",
            match ? m.san : consequence(m).text,
          );
        else
          record(
            i,
            m,
            focus,
            "incomplete",
            "Andere Idee · keine sichere Bewertung",
            false,
            "uncertain",
          );
      }
    }
  }
  return { ...row, version, revision, observations };
}

export function batch(row) {
  const offset = current(row) ? row.offset || 0 : 0;
  const result = diagnose(row, offset, 12);
  const observations = [
    ...(offset ? row.observations : []),
    ...result.observations,
  ];
  return {
    ...result,
    observations,
    offset: Math.min(row.moves.length, offset + 12),
  };
}
