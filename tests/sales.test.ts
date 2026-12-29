import { expect, test } from "vitest";
import { initial, parsePlan, serialize } from "../src/salesPlan";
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
