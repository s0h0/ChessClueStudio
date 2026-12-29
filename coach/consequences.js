import { Chess } from "chess.js";
import { value } from "./engine.js";
export const severity = { loss: 3, deadline: 750 };
const gain = (m) =>
  (value[m.captured] || 0) + (m.promotion ? value[m.promotion] - 1 : 0);
export function consequence(m, min = severity.loss) {
  const after = new Chess(m.after);
  if (after.isGameOver()) return null;
  const legal = after.moves({ verbose: true });
  const mate = legal.find((r) => r.san.endsWith("#"));
  if (mate)
    return {
      kind: "mate",
      reply: mate.lan,
      text: "Danach setzt " + mate.san + " sofort matt.",
    };
  for (const r of legal) {
    if (!r.captured || gain(r) - gain(m) < min) continue;
    const next = new Chess(r.after);
    if (next.isGameOver()) continue;
    const answers = next.moves({ verbose: true });
    if (
      answers.some(
        (a) => a.san.endsWith("#") || gain(r) - gain(m) - gain(a) < min,
      )
    )
      continue;
    return {
      kind: "loss",
      reply: r.lan,
      text:
        r.san +
        " gewinnt Material. Auch ein sofortiger Gegenschlag gleicht das nicht aus.",
    };
  }
  return null;
}
export function protect(root, history, code) {
  const g = new Chess(root);
  for (const m of history) g.move(m);
  const move = g.move(code);
  if (g.isGameOver()) return null;
  const danger = consequence(move);
  if (!danger) return null;
  g.move(danger.reply);
  if (
    g.isDraw() ||
    (danger.kind === "loss" && g.moves().some((r) => r.endsWith("+")))
  )
    return null;
  g.undo();
  g.undo();
  return g
    .moves({ verbose: true })
    .some((m) => m.lan !== code && !consequence(m))
    ? danger
    : null;
}
