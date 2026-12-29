import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect } from "vitest";
import { Diagram, line } from "../src/board";
import { parse, issues, scene } from "../src/model";
const p = parse(JSON.parse(readFileSync("public/ChessClue-332.json", "utf8")));
const card = (n: number) =>
  p.cards.find((c) => c.id === "M01-board-" + String(n).padStart(3, "0"))!;
function show(n: number, back = true, stage = 4) {
  const c = card(n);
  expect(issues(c, p)).toEqual([]);
  return renderToStaticMarkup(
    <Diagram
      board={(back ? c.back : c.front)[0]}
      palette={p.layout.palette}
      stage={stage}
    />,
  );
}
it("keeps the eight dotted borders unnumbered on both sides", () => {
  for (const n of [3]) {
    expect(card(n).answer.de).toBe("[correct|Acht] Felder.");
    for (const stage of [0, 4]) {
      const front = show(n, false, stage);
      expect(front.match(/stroke-dasharray="\.01 \.145"/g)).toHaveLength(8);
      expect(front).not.toMatch(/<circle|<text/);
    }
    expect(show(n)).not.toMatch(/<circle|<text/);
  }
});
it("counts visited squares only and draws one start circle and one check", () => {
  for (const [n, path] of [
    [9, "d4"],
    [10, "f3"],
    [11, "c5"],
    [12, "c5 c4"],
    [15, "d4 d5 d6"],
    [31, "e4"],
  ] as const) {
    const svg = show(n);
    expect(
      [...svg.matchAll(/data-count-square="(\w+)"/g)]
        .map((m) => m[1])
        .join(" "),
    ).toBe(path);
    expect(svg.match(/<circle/g)).toHaveLength(1);
    expect(svg.match(/data-count-check=/g)).toHaveLength(1);
    expect(svg).toContain('data-count-check="' + path.slice(-2) + '"');
    expect(card(n).back[0].marks[0].from).toBe(card(n).back[0].marks[1].from);
  }
  expect(show(10)).not.toContain("<text");
  expect(show(12, false)).not.toContain('data-from="c4"');
});
it("extends the single step shaft without changing chess arrow geometry", () => {
  expect(line("c4", "d4", false, false, true).short).toBe(true);
  expect(line("c4", "d4", false, false).short).toBe(false);
});
it("retains move numbers on unrelated multi-arrow diagrams", () => {
  const board = structuredClone(card(11).back[0]);
  board.marks = ["c3", "d3"].map((from, i) => ({
    from,
    to: i === 0 ? "d3" : "d5",
    role: "solution",
    shape: "arrow",
    stage: 4,
  }));
  delete board.counting;
  board.kind = "playable";
  const svg = renderToStaticMarkup(
    <Diagram board={board} palette={p.layout.palette} />,
  );
  expect(svg).toMatch(/>1<.*>2</);
});
it("requires counted fields behind a green total", () => {
  const c = structuredClone(card(3));
  c.back[0].marks = [];
  expect(issues(c, p).join()).toContain("missing board role");
});
it("places the check away from the incoming vertical arrowhead", () => {
  expect(show(10)).toContain(
    'data-count-check="f3" transform="translate(5.74 5.26)"',
  );
  expect(show(12)).toContain(
    'data-count-check="c4" transform="translate(2.74 4.74)"',
  );
});

it("never labels fields or arrows with counts on M01 diagrams", () => {
  for (let n = 1; n <= 32; n++) {
    for (const board of [...card(n).front, ...card(n).back]) {
      const svg = renderToStaticMarkup(
        <Diagram
          board={{ ...board, coordinates: false }}
          palette={p.layout.palette}
        />,
      );
      expect(svg, String(n)).not.toContain("<text");
    }
  }
});
it("matches the two arrow colors on card 013 with both languages", () => {
  for (const back of [false, true]) {
    const svg = show(13, back);
    expect(svg).toContain(p.layout.palette.focus);
    expect(svg).toContain(p.layout.palette.candidate);
    expect(svg).toContain('stroke-dasharray=".18 .09"');
  }
  expect(card(13).question.de).toContain("[focus|blaue]");
  expect(card(13).question.en).toContain("[candidate|orange]");
});

it("rotates the same 25 selectable squares for a teaching cutout", () => {
  const b = { ...scene(), coordinates: false, cutout: 5 as const };
  for (const orientation of ["white", "black"] as const) {
    const svg = renderToStaticMarkup(
      <Diagram
        board={{ ...b, orientation }}
        palette={p.layout.palette}
        select={() => {}}
        size={5}
      />,
    );
    const keys = [...svg.matchAll(/data-square="([a-h][1-8])"/g)].map(
      (m) => m[1],
    );
    expect(keys).toEqual(
      [..."54321"].flatMap((r) => [..."abcde"].map((f) => f + r)),
    );
    expect(svg).toContain(
      orientation === "white" ? "translate(0 -3)" : "translate(-3 0)",
    );
  }
});
