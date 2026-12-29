import { current } from "./evidence.js";

export function ownMoves(row) {
  const starts = row.root.split(" ")[1] === row.player;
  return Math.floor((row.moves.length + Number(starts)) / 2);
}

export function overview(reports, summary) {
  const games = reports.filter(current);
  const sum = (key) => summary.reduce((n, s) => n + s[key], 0);
  return {
    games: games.length,
    stale: reports.length - games.length,
    moves: games.reduce((n, r) => n + ownMoves(r), 0),
    all: games.reduce((n, r) => n + r.moves.length, 0),
    total: sum("total"),
    outcomes: ["independent", "assisted", "misses"].map(sum),
  };
}

export function renderOverview(data) {
  const stats = overview(data.reports, data.summary);
  const el = (id) => document.getElementById(id);
  for (const key of ["games", "moves", "total"])
    el("count-" + key).textContent = stats[key].toLocaleString("de");
  for (const [key, one, many] of [
    ["games", "Partie", "Partien"],
    ["moves", "Eigener Zug", "Eigene Züge"],
    ["total", "Lernchance", "Lernchancen"],
  ])
    el("count-" + key).nextElementSibling.textContent =
      stats[key] === 1 ? one : many;
  el("scope").textContent =
    data.name +
    " · " +
    stats.all +
    (stats.all === 1 ? " Zug insgesamt" : " Züge beider Seiten") +
    (stats.stale
      ? " · Veraltete Berichte ausgelassen (" + stats.stale + ")"
      : "");
  el("breakdown").hidden = !stats.total;
  el("emptyChart").hidden = !!stats.total;
  el("emptyChart").textContent = stats.games
    ? "Noch keine sicher erkannten Lernchancen. Nicht jede Partie bietet eine passende Gelegenheit."
    : "Nach deiner ersten Auswertung siehst du hier deine Lernchancen.";
  stats.outcomes.forEach((value, i) => {
    el("segment-" + i).style.width =
      (stats.total ? (100 * value) / stats.total : 0) + "%";
    el("value-" + i).textContent = String(value);
  });
}
