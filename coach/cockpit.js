import { Chess } from "chess.js";
import { current, profile, replay } from "./evidence.js";
import { ownMoves, overview } from "./report.js";
import { end, names } from "./tutor.js";
import { presetTitle } from "./policy.js";

const get = (id) => document.getElementById(id);
const labels = ["Selbstständig", "Mit Hilfe", "Verpasst"];
const colors = ["#087668", "#7146be", "#c36a19"];
const side = (c) => (c === "w" ? "Weiß" : "Schwarz");
const level = ["", "Leicht", "Mittel", "Stark"];
const pieceNames = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}
function action(text, fn) {
  const el = node("button", text);
  el.onclick = fn;
  return el;
}
function duration(seconds) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(seconds % 60).padStart(2, "0") +
    " min"
  );
}
export function gameFacts(row) {
  const game = replay(row.root, row.moves);
  const moves = game.history({ verbose: true });
  const mine = moves.filter((m) => m.color === row.player);
  return {
    moves,
    result: end(game) || "Zur Analyse beendet · kein Spielergebnis",
    own: mine.length,
    captures: mine.filter((m) => m.captured).length,
    checks: mine.filter((m) => /[+#]$/.test(m.san)).length,
    castle: mine.some((m) => m.isKingsideCastle() || m.isQueensideCastle()),
    promotions: mine.filter((m) => m.promotion).length,
    stats: overview([row], profile([row])),
  };
}
function ring(el, stats) {
  let offset = 0;
  const parts = stats.outcomes.map((n, i) => {
    const start = offset;
    offset += (100 * n) / stats.total;
    return colors[i] + " " + start + "% " + offset + "%";
  });
  el.style.background = stats.total
    ? "conic-gradient(" + parts.join(",") + ")"
    : "#e6deef";
  const content = node("div");
  content.append(
    node("strong", stats.total),
    node("span", stats.total === 1 ? "Chance" : "Chancen"),
  );
  el.replaceChildren(content);
}
export function showTrend(data, select) {
  const sorted = [...data.reports].sort((a, b) => b.date - a.date);
  const games = sorted.filter(current).reverse();
  const chart = get("trend");
  chart.replaceChildren();
  chart.hidden = !games.length;
  if (!games.length) return;
  const recent = games.slice(-6);
  const scale = Math.max(1, ...recent.map(ownMoves));
  const bars = node("div", null, "columns");
  for (const r of recent) {
    const n = ownMoves(r);
    const number = sorted.length - sorted.indexOf(r);
    const btn = action("", () => select(r));
    btn.setAttribute(
      "aria-label",
      "Partie " + number + " · " + n + " eigene Züge · Analyse öffnen",
    );
    const bar = node("span");
    bar.style.height = Math.max(2, Math.round((54 * n) / scale)) + "px";
    btn.append(node("b", n), bar, node("small", "#" + number));
    bars.append(btn);
  }
  chart.append(
    node("h3", "Eigene Züge pro Partie"),
    node("p", "Wähle einen Balken für den Bericht."),
    bars,
  );
  const text = node(
    "p",
    "Ø " +
      (
        games.reduce((n, r) => n + ownMoves(r), 0) / games.length
      ).toLocaleString("de", { maximumFractionDigits: 1 }) +
      " eigene Züge · " +
      duration(games.reduce((n, r) => n + r.elapsed, 0)) +
      " Spielzeit gesamt",
  );
  chart.append(text);
}
function positionView(row, moves, inspect) {
  const block = node("div", null, "replay-card");
  const board = node("div", null, "mini-board cg-wrap");
  board.setAttribute("role", "img");
  const status = node("strong");
  status.setAttribute("aria-live", "polite");
  const slider = node("input");
  slider.type = "range";
  slider.min = "0";
  slider.max = String(moves.length);
  slider.setAttribute("aria-label", "Stellung nach Halbzug");
  const prev = action("←", () => show(+slider.value - 1)),
    next = action("→", () => show(+slider.value + 1));
  prev.setAttribute("aria-label", "Vorherige Stellung");
  next.setAttribute("aria-label", "Nächste Stellung");
  const play = action("Stellung öffnen", () =>
    inspect(row.root, row.moves.slice(0, +slider.value)),
  );
  const controls = node("div", null, "scrub");
  controls.append(prev, slider, next);
  block.append(status, board, controls, play);
  function show(i) {
    slider.value = String(i);
    const m = moves[i - 1];
    status.textContent = m
      ? side(m.color) + " · " + m.from + " → " + m.to + " · " + m.san
      : "Startstellung";
    slider.setAttribute("aria-valuetext", status.textContent);
    prev.disabled = i === 0;
    next.disabled = i === moves.length;
    const game = new Chess(m?.after || row.root);
    const cells = game.board().flat();
    if (row.player === "b") cells.reverse();
    board.replaceChildren();
    const description = [];
    cells.forEach((p, index) => {
      const square = node("span");
      const file = index % 8,
        rank = Math.floor(index / 8);
      const name =
        "abcdefgh"[row.player === "w" ? file : 7 - file] +
        (row.player === "w" ? 8 - rank : rank + 1);
      if ((file + rank) % 2) square.className = "dark";
      if (m && [m.from, m.to].includes(name)) square.classList.add("played");
      if (p) {
        square.append(
          node(
            "piece",
            null,
            pieceNames[p.type] + " " + (p.color === "w" ? "white" : "black"),
          ),
        );
        description.push(side(p.color) + " " + names[p.type] + " " + name);
      }
      if (!file) square.append(node("em", name[1]));
      if (rank === 7) square.append(node("b", name[0]));
      board.append(square);
    });
    board.setAttribute(
      "aria-label",
      side(game.turn()) + " am Zug. " + description.join(", "),
    );
  }
  slider.oninput = () => show(+slider.value);
  show(moves.length);
  return { block, show };
}
export function describeMoment(o) {
  const match = /^([a-h][1-8])([a-h][1-8])([qrbn])?(?: → ([a-h][1-8]))?$/.exec(
    o.proof,
  );
  if (!match) return o.proof;
  const [, from, to, promotion, target] = match;
  const piece = new Chess(o.fen).get(from);
  if (!piece) return o.proof;
  const idea =
    names[piece.type] +
    " von " +
    from +
    " nach " +
    to +
    (promotion ? " mit Umwandlung in " + names[promotion] : "") +
    ". ";
  if (o.kind === "mate") return idea + "Das ist Matt.";
  if (o.kind === "loose")
    return idea + "Damit lässt sich die ungeschützte Figur schlagen.";
  if (!target) return idea;
  if (o.kind === "pin")
    return idea + "Die Figur auf " + target + " muss ihren König abschirmen.";
  return (
    idea +
    "Nach der Antwort auf das Schach kannst du die Figur auf " +
    target +
    " schlagen."
  );
}
export function renderGame(row, inspect, title) {
  const area = get("latest");
  const facts = gameFacts(row);
  const summary = node("div", null, "game-summary");
  const header = node("div", null, "game-head");
  header.append(
    node("strong", facts.result),
    node(
      "span",
      [
        side(row.player),
        "Clue · " + level[row.options.level],
        presetTitle(row.options),
        duration(row.elapsed),
      ].join("  /  "),
    ),
  );
  const position = positionView(row, facts.moves, inspect);
  const grid = node("div", null, "facts");
  for (const [name, value] of [
    ["Eigene Züge", facts.own],
    ["Schlagzüge", facts.captures],
    ["Schachgebote", facts.checks],
    ["Rochade", facts.castle ? "Ja" : "Nein"],
    ["Umwandlungen", facts.promotions],
    ["Hilfen", row.help],
  ]) {
    const cell = node("div");
    cell.append(node("strong", value), node("span", name));
    grid.append(cell);
  }
  const score = node("div", null, "score-card");
  const donut = node("div", null, "ring");
  ring(donut, facts.stats);
  const legend = node("div", null, "score-key");
  labels.forEach((label, i) =>
    legend.append(node("span", label + " · " + facts.stats.outcomes[i])),
  );
  score.append(donut, legend);
  const info = node("div");
  info.append(header, grid, score);
  if (!facts.stats.total)
    info.append(
      node(
        "p",
        "Keine abgeschlossene Lernchance erkannt. Das ist kein Fehler.",
      ),
    );
  summary.append(position.block, info);
  area.append(summary);
  const moments = node("div", null, "moments");
  for (const o of row.observations.filter(current)) {
    const move = facts.moves[o.ply];
    if (!move) continue;
    const verified = o.confidence === "verified" && o.outcome !== "incomplete";
    const key = !verified
      ? "open"
      : o.outcome === "miss"
        ? "miss"
        : o.assistance.length
          ? "aided"
          : "solved";
    const item = node("article", null, key);
    const turn = Number(move.before.split(" ")[5]);
    item.append(
      node(
        "small",
        {
          open: "Offen",
          miss: "Verpasst",
          aided: "Mit Hilfe gelöst",
          solved: "Selbstständig gelöst",
        }[key],
      ),
      node(
        "strong",
        turn +
          ". " +
          side(move.color) +
          " · " +
          move.san +
          " · " +
          title(o.kind),
      ),
      node("p", describeMoment(o)),
    );
    const reveal = action("Vor dem Zug", () => {
      position.show(o.ply);
      position.block.querySelector("input").focus({ preventScroll: true });
      position.block.scrollIntoView({ block: "center" });
    });
    item.append(
      reveal,
      action("Hier üben", () => inspect(row.root, row.moves.slice(0, o.ply))),
    );
    for (const button of item.querySelectorAll("button"))
      button.setAttribute(
        "aria-label",
        button.textContent + " · Zug " + turn + " · " + title(o.kind),
      );
    moments.append(item);
  }
  if (moments.childElementCount)
    area.append(node("h3", "Deine Schlüsselmomente"), moments);
}
