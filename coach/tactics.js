import { Chess } from "chess.js";
import { value } from "./engine.js";
export const motifs = {
  loose: "Ungedeckte Figur",
  fork: "Gabel",
  pin: "Fesselung",
  skewer: "Spieß",
  discovery: "Abzug",
  mate: "Matt in einem Zug",
};
const pieces = (g) => g.board().flat().filter(Boolean);
const king = (g, c) =>
  pieces(g).find((p) => p.type === "k" && p.color === c).square;
const attacked = (g, a, b, c) => g.attackers(b, c).includes(a);
function behind(g, blocker, source, target, c) {
  const copy = new Chess(g.fen());
  copy.remove(blocker);
  return !attacked(g, source, target, c) && attacked(copy, source, target, c);
}
// A short material exercise ends after the capture and one possible recapture.
// No estimate of the game result is inferred.
function secure(m) {
  const g = new Chess(m.after);
  return (
    !!m.captured &&
    !g.isDraw() &&
    !g
      .moves({ verbose: true })
      .some(
        (r) =>
          r.san.endsWith("#") ||
          r.promotion ||
          value[r.captured] >= value[m.captured],
      )
  );
}
export function tactics(fen, focus = "mixed", first = false) {
  const before = new Chess(fen),
    out = [];
  const accepts = (id) => focus === "mixed" || focus === id;
  for (const m of before.moves({ verbose: true })) {
    const g = new Chess(m.after),
      c = m.color;
    if (m.san.endsWith("#")) {
      if (accepts("mate")) out.push({ id: "mate", move: m.lan });
    } else if (
      accepts("loose") &&
      value[m.captured] >= 3 &&
      !before.isAttacked(m.to, g.turn()) &&
      secure(m)
    ) {
      out.push({ id: "loose", move: m.lan });
    } else if (!g.isGameOver()) {
      const k = king(g, g.turn());
      const checks = g.attackers(k, c);
      const targets = pieces(g).filter(
        (p) => p.color !== c && value[p.type] >= 3,
      );
      for (const { square: t } of targets) {
        const direct = attacked(g, m.to, t, c);
        if (
          accepts("pin") &&
          !checks.length &&
          direct &&
          "brq".includes(m.piece) &&
          behind(g, t, m.to, k, c) &&
          !g
            .moves({ verbose: true })
            .some((r) => r.from === t || r.to === m.to || r.san.endsWith("#"))
        ) {
          out.push({ id: "pin", move: m.lan, target: t });
          break;
        }
        if (!checks.length || m.captured) continue;
        let id;
        if (checks.includes(m.to) && direct) id = "fork";
        else if (
          checks.includes(m.to) &&
          "brq".includes(m.piece) &&
          behind(g, k, m.to, t, c)
        )
          id = "skewer";
        else if (
          checks.some((a) => a !== m.to && !attacked(before, a, k, c)) &&
          direct
        )
          id = "discovery";
        if (!id || !accepts(id)) continue;
        const defenses = g.moves({ verbose: true });
        if (
          defenses.length &&
          defenses.every(
            (r) =>
              !r.captured &&
              !r.promotion &&
              !r.san.endsWith("#") &&
              new Chess(r.after)
                .moves({ verbose: true })
                .some((f) => f.from === m.to && f.to === t && secure(f)),
          )
        ) {
          out.push({ id, move: m.lan, target: t });
          break;
        }
      }
    }
    if (first && out.length) break;
  }
  return out;
}
export function follow(fen, target) {
  return new Chess(fen)
    .moves({ verbose: true })
    .filter((m) => m.to === target && secure(m))
    .map((m) => m.lan);
}
export function offer(fen, list, o) {
  if (o.mode !== "guided" || !+o.frequency || Math.random() >= 1 / +o.frequency)
    return;
  const until = performance.now() + 450;
  for (const item of list
    .filter((x) => x.loss < 9 && !x.mate && x.score >= list[0].score - 5)
    .slice(0, 12)) {
    if (performance.now() > until) break;
    const next = new Chess(fen).move(item.move);
    if (tactics(next.after, o.topic, true).length) return item.move;
  }
}
