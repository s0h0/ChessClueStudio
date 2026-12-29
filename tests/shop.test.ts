import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import items from "../src/shop.json";

test("Shop and public business case agree on offers and audiences", () => {
  const plan = readFileSync("docs/BUSINESS_CASE.md", "utf8");
  expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
  expect(new Set(items.map((item) => item.name)).size).toBe(items.length);
  for (const item of items) {
    expect(item.example.trim()).not.toBe("");
    expect(plan).toContain(
      `| **${item.name}** | ${item.groups.join(", ")} | ${item.description} |`,
    );
  }
});
