import { expect, test } from "vitest";
import { initial, parsePlan, serialize } from "../src/salesPlanModel";
test("sales template round trips with distinct identities", () => {
  expect(parsePlan(serialize(initial))).toEqual(initial);
});
test("reject malformed or duplicate tasks and incompatible files", () => {
  for (const data of [
    { version: 2, tasks: [] },
    { version: 1, tasks: [...initial, initial[0]] },
    { version: 1, tasks: [{ ...initial[0], title: " " }] },
    { version: 1, tasks: [{ ...initial[0], status: "?" }] },
  ])
    expect(() => parsePlan(JSON.stringify(data))).toThrow();
});
import { vi } from "vitest";
import { save } from "../src/salesPlanModel";
test("a stale tab cannot overwrite another edit", () => {
  const setItem = vi.fn();
  vi.stubGlobal("localStorage", { getItem: () => serialize([]), setItem });
  try {
    expect(() => save(initial, null)).toThrow("conflict");
    expect(setItem).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
test("even escaped notes fit the import limit", () => {
  const rows = Array.from({ length: 250 }, (_, i) => ({
    ...initial[0],
    id: String(i),
    title: "\u0001".repeat(120),
    note: "\u0001".repeat(1200),
  }));
  const raw = serialize(rows);
  expect(new Blob([raw]).size).toBeLessThan(3000000);
  expect(parsePlan(raw)).toEqual(rows);
});
