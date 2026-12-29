import { priority, recallStore } from "../learning/recall";
import { available, draw, version } from "./engine";
import type { Exercise } from "./catalogue";

export const cardMemory = recallStore("chessclue.recall.v1." + version);
export function mistakes(topic = "Entdecken") {
  const h = cardMemory.read();
  return available(topic)
    .filter((e) => h.cards[e.family]?.streak === 0)
    .sort((a, b) => h.cards[a.family].last - h.cards[b.family].last);
}
export function practiceDraw(
  theme: string,
  count: number,
  previous: Exercise[],
) {
  const h = cardMemory.read();
  return draw(theme, count, previous, Math.random, available(theme), (e) =>
    priority(h, e.family),
  );
}
