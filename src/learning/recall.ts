import { z } from "zod";

// One entry per public exercise. Only completed attempts advance the clock.
const state = z.strictObject({
  turn: z.int().nonnegative(),
  cards: z.record(
    z.string(),
    z.strictObject({
      streak: z.int().min(0).max(5),
      last: z.int().nonnegative(),
    }),
  ),
});
export type Recall = z.infer<typeof state>;
export const blank = (): Recall => ({ turn: 0, cards: {} });
export function remember(h: Recall, id: string, right: boolean) {
  h.cards[id] = {
    last: ++h.turn,
    streak: right ? Math.min(5, (h.cards[id]?.streak ?? 0) + 1) : 0,
  };
}

// Lower costs come first. Rotate unresolved mistakes oldest first. Revisit
// successes after widening gaps, or sooner if a small topic is exhausted.
export function priority(h: Recall, id: string) {
  const c = h.cards[id];
  if (!c) return 0;
  if (!c.streak) return -1000 + c.last / (h.turn + 1);
  const remaining = 10 * 2 ** (c.streak - 1) - (h.turn - c.last);
  return remaining > 0 ? 50 + remaining : -10 + remaining / (h.turn + 1);
}

export function recallStore(key: string) {
  let fallback: Recall | undefined;
  function read(): Recall {
    if (fallback) return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw ? state.parse(JSON.parse(raw)) : blank();
    } catch {
      return (fallback = blank());
    }
  }
  function save(h: Recall) {
    try {
      if (h.turn) localStorage.setItem(key, JSON.stringify(h));
      else localStorage.removeItem(key);
      fallback = undefined;
    } catch {
      fallback = h;
    }
  }
  return {
    read,
    record(id: string, right: boolean) {
      const h = read();
      remember(h, id, right);
      save(h);
    },
    clear() {
      save(blank());
    },
    get temporary() {
      return !!fallback;
    },
  };
}
