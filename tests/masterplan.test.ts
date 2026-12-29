import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const read = (file: string) => readFileSync(file, "utf8");
const tasks = read("TODO.md").split("\n---\n")[0];
const entries = [
  ...tasks.matchAll(
    /^- \[([ x])\] \*\*([A-Z]+-\d+)\*\* · P[12] · ([\d,]+) PT · benötigt (.*?) · .+ — .+$/gm,
  ),
];
const ids = entries.map((row) => row[2]);

test("issue 23 maps all 31 requirements to 63 unique tasks", () => {
  const rows = read("docs/MASTERPLAN_23.md")
    .split("\n")
    .filter((line) => /^\| \d+ \|/.test(line));
  expect(rows.map((line) => Number(line.split("|")[1]))).toEqual(
    Array.from({ length: 31 }, (_, i) => i + 1),
  );
  expect(new Set(ids).size).toBe(63);
  expect(entries).toHaveLength(63);
  expect(tasks).toContain(
    entries.filter((row) => row[1] === "x").length + " von 63 abgenommen",
  );
  expect(
    new Set(rows.flatMap((line) => line.split("|").at(-2)!.trim().split(", "))),
  ).toEqual(new Set(ids));
});

test("prerequisites exist and have no cycles", () => {
  const deps = new Map(
    entries.map((row) => [row[2], row[4] === "–" ? [] : row[4].split(", ")]),
  );
  const done = new Set<string>();
  function visit(id: string, path: string[]) {
    if (done.has(id)) return;
    expect(path).not.toContain(id);
    expect(deps.has(id), id).toBe(true);
    for (const dep of deps.get(id)!) visit(dep, [...path, id]);
    done.add(id);
  }
  visit("PAY-12", []);
  expect(done).toEqual(new Set(ids));
});

test("milestone estimates match the roadmap and minimum effort", () => {
  const phases = tasks.split(/^## M\d · /m).slice(1);
  expect(phases).toHaveLength(8);
  const roadmap = read("docs/ROADMAP.md");
  phases.forEach((phase, index) => {
    const [name, range] = phase.split("\n")[0].replace(" PT", "").split(" · ");
    expect(roadmap).toContain(`| M${index + 1} | ${name} | ${range} |`);
    const cost = entries
      .filter((row) => phase.includes(row[0]))
      .reduce((sum, row) => sum + Number(row[3].replace(",", ".")), 0);
    expect(cost).toBe(Number(range.split("–")[0]));
  });
});
