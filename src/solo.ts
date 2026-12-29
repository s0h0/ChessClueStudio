import { priority, recallStore } from "./learning/recall";
import { rounds } from "./match";
export const soloMemory = recallStore("chessclue.solo.v1");
export const soloId = (seed: number, index: number) =>
  "solo-" + index + "-" + ((seed >> index) & 1);
// Preserve the legacy 5-bit challenge URL and scoring. Each bit selects
// the original or mirrored version of one of the five classic positions.
export function soloSeed(seed: number) {
  const h = soloMemory.read();
  for (let i = 0; i < rounds; i++) {
    const mirror = seed ^ (1 << i);
    if (priority(h, soloId(mirror, i)) < priority(h, soloId(seed, i)))
      seed = mirror;
  }
  return seed;
}
