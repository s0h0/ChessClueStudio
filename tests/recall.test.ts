import { it, expect, vi, afterEach } from "vitest";
import { blank, remember, priority, recallStore } from "../src/learning/recall";
import { training, tasks, record, form } from "../src/learning/mastery";
import { missions } from "../src/learning/catalogue";
import { available } from "../src/pool/engine";
import { cardMemory, mistakes, practiceDraw } from "../src/pool/recall";
import { soloMemory, soloId, soloSeed } from "../src/solo";

function mockStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key),
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
  return store;
}
afterEach(() => vi.unstubAllGlobals());
it("prioritises mistakes fairly, retires successes and spaces them out", () => {
  const h = blank();
  remember(h, "a", false);
  remember(h, "b", false);
  expect(priority(h, "a")).toBeLessThan(priority(h, "b"));
  remember(h, "a", false);
  expect(priority(h, "b")).toBeLessThan(priority(h, "a"));
  remember(h, "a", true);
  expect(priority(h, "a")).toBeGreaterThan(priority(h, "new"));
  for (let i = 0; i < 10; i++) remember(h, "x", true);
  expect(priority(h, "a")).toBeLessThan(0);
  remember(h, "a", true);
  for (let i = 0; i < 10; i++) remember(h, "x", true);
  expect(priority(h, "a")).toBeGreaterThan(0);
  remember(h, "a", false);
  expect(h.cards.a.streak).toBe(0);
});
it("draws past misses first, respects the topic and avoids correct cards when possible", () => {
  mockStorage();
  const [a, b] = available("fact");
  cardMemory.record(a.family, false);
  cardMemory.record(b.family, true);
  expect(mistakes("fork")).toEqual([]);
  const round = practiceDraw("fact", 5, [a, b]);
  expect(round[0]).toBe(a);
  expect(round).not.toContain(b);
  expect(new Set(round.map((e) => e.family)).size).toBe(5);
  cardMemory.record(a.family, true);
  expect(mistakes()).toEqual([]);
  cardMemory.clear();
  expect(cardMemory.read()).toEqual(blank());
});
it("recovers from invalid and unavailable storage without losing session answers", () => {
  const storage = mockStorage();
  storage.set("k", "{");
  const mem = recallStore("k");
  expect(mem.read()).toEqual(blank());
  vi.stubGlobal("localStorage", undefined);
  mem.record("card", false);
  expect(mem.temporary).toBe(true);
  expect(mem.read().cards.card.streak).toBe(0);
  mem.clear();
  expect(mem.read()).toEqual(blank());
});
it("repeats exact Academy practice mistakes without exposing checkpoints", () => {
  const m = missions[0];
  const cards = tasks(m).filter((c) => c.learning?.activity === "practice");
  const h = [record(cards[1], "training", false, false, 0)];
  expect(training(m, h)).toBe(cards[1]);
  h.push(
    record(cards[1], "training", true, false, 0),
    record(form(m, 0)[0], "checkpoint", false, false, 0),
  );
  expect(training(m, h)).not.toBe(cards[1]);
  expect(training(m, h).learning?.activity).toBe("practice");
});
it("reuses the missed mirror in classic solo without changing other seed bits", () => {
  mockStorage();
  soloMemory.record(soloId(0, 1), false);
  expect(soloSeed(31)).toBe(29);
  soloMemory.record(soloId(0, 1), true);
  expect(soloSeed(0)).toBe(2);
});
it("keeps room for new cards when many mistakes are waiting", () => {
  mockStorage();
  const missed = available("fact").slice(0, 5);
  for (const e of missed) cardMemory.record(e.family, false);
  const round = practiceDraw("fact", 5, missed);
  expect(round[0]).toBe(missed[0]);
  expect(missed).not.toContain(round[1]);
});
it(
  "continues introducing unseen cards across hundreds of perfect rounds",
  { timeout: 20000 },
  () => {
    const h = blank();
    vi.spyOn(cardMemory, "read").mockImplementation(() => h);
    const random = vi.spyOn(Math, "random").mockReturnValue(0.5);
    try {
      let previous: ReturnType<typeof available> = [];
      const total = available("Entdecken").length;
      for (let i = 0; i < total && Object.keys(h.cards).length < total; i++) {
        const hand = practiceDraw("Entdecken", 10, previous);
        expect(hand.some((e) => !h.cards[e.family])).toBe(true);
        for (const e of hand) remember(h, e.family, true);
        previous = hand;
      }
      expect(Object.keys(h.cards)).toHaveLength(total);
    } finally {
      random.mockRestore();
      vi.restoreAllMocks();
    }
  },
);
