import { coachXp } from "../src/learning/coachXp.ts";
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

export function suggestions(summary) {
  const result = [...summary];
  for (const [kind, tip] of [
    ["centre", "Besetze die Brettmitte und schaffe Platz für deine Figuren."],
    ["loose", "Suche eine Figur, die du sicher schlagen kannst."],
    ["mate", "Finde ein Schach, aus dem der König nicht entkommt."],
  ]) {
    if (result.length >= 3) break;
    if (!result.some((s) => s.kind === kind))
      result.push({ kind, tip, advice: "Zum Ausprobieren" });
  }
  return result;
}

// Use the priority assigned by profile(), including its recovery rule.
export function takeaways(summary, title) {
  if (!summary.length)
    return [
      "Clue hat noch zu wenige Hinweise auf deine Stärken.",
      "Probiere eine Übung aus, bis Clue eine Lernchance erkennt.",
    ];
  const best = [...summary].sort(
    (a, b) =>
      b.independent / b.total - a.independent / a.total ||
      b.independent - a.independent ||
      b.assisted - a.assisted,
  )[0];
  const count = (s, n) =>
    s.total === 1 ? "die einzige Chance" : n + " von " + s.total + " Chancen";
  const success = best.independent || best.assisted;
  const strength = success
    ? "Beim Thema „" +
      title(best.kind) +
      "“ hast du " +
      count(best, success) +
      (best.independent ? " selbstständig genutzt." : " mit Hilfe genutzt.")
    : "Clue hat noch keine gelöste Lernchance erkannt.";
  const next = summary[0];
  const topic = "„" + title(next.kind) + "“";
  let focus;
  if (next.rank === 4)
    focus =
      "Bei " +
      topic +
      " hast du dich verbessert – nach dem letzten Fehler hast du mindestens zwei Chancen selbstständig genutzt.";
  else if (next.misses)
    focus =
      "Bei " +
      topic +
      " hast du " +
      count(next, next.misses) +
      " verpasst – übe das noch einmal.";
  else if (next.assisted)
    focus =
      "Bei " +
      topic +
      " hast du " +
      count(next, next.assisted) +
      " mit Hilfe genutzt – versuche es jetzt ohne Hilfe.";
  else
    focus =
      "Bei " +
      topic +
      " hast du " +
      count(next, next.independent) +
      " genutzt – probiere eine neue Stellung.";
  return [strength, focus];
}

export function rank(xp) {
  const levels = [
    [0, "Brettentdecker"],
    [15, "Zugfinder"],
    [40, "Taktikspürnase"],
    [80, "Schachforscher"],
  ];
  const index = levels.findLastIndex(([min]) => xp >= min);
  return { title: levels[index][1], next: levels[index + 1] };
}

export function renderOverview(data) {
  const stats = overview(data.reports, data.summary);
  const el = (id) => document.getElementById(id);
  const xp = coachXp(data.attempts);
  const { title, next } = rank(xp);
  el("rankName").textContent = data.name + " · Sammelrang";
  el("rankTitle").textContent = title;
  el("rankBar").hidden = !next;
  el("rankBar").max = next?.[0] ?? 1;
  el("rankBar").value = xp;
  el("rankNext").textContent =
    xp +
    " Coach-XP · " +
    (next
      ? "Noch " + (next[0] - xp) + " XP bis „" + next[1] + "“"
      : "Höchster Sammelrang");
  el("count-average").textContent = stats.games
    ? (stats.moves / stats.games).toLocaleString("de", {
        maximumFractionDigits: 1,
      })
    : "–";
  el("count-solved").textContent = stats.outcomes[0];
  el("count-topics").textContent = data.summary.length;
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
