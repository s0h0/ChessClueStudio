import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calculate, readData, schema, update, render } from "../scripts/kdp.ts";

describe("KDP #33", () => {
  const example = {
    preisCent: 1000,
    satzProzent: 60,
    druckCent: 400,
    fixCent: 10100,
  } as const;
  it("rounds 101 EUR / 2 EUR up to 51 units", () => {
    expect(calculate(example)).toEqual({ beitragCent: 200, schwelle: 51 });
    expect(calculate({ ...example, fixCent: 10000 }).schwelle).toBe(50);
  });
  it.each([600, 601])(
    "has no finite break-even at print cost %i",
    (druckCent) => {
      expect(calculate({ ...example, druckCent }).schwelle).toBeNull();
      const d = readData();
      d.Quizkartenheft.varianten[0].druckCent = druckCent;
      expect(render(d)).toContain("nicht erreichbar");
    },
  );
  it("validates the published figures and the complete generated section", () => {
    const d = schema.parse(readData());
    const rows = [
      ...d.Quizkartenheft.varianten,
      ...d.Arbeitsblättermappe.varianten,
    ];
    expect(
      rows.map((v) => [v.id, calculate(v).beitragCent, calculate(v).schwelle]),
    ).toEqual([
      ["Q1", 395, 102],
      ["Q2", 405, 129],
      ["A1", 513, 106],
      ["A2", 465, 142],
    ]);
    const paper = readFileSync(
      new URL("../docs/KDP.md", import.meta.url),
      "utf8",
    );
    expect(update(paper, d)).toBe(paper);
    expect(render(d)).toContain("A1 13,5 Stunden");
    expect(() => update("<!-- kdp:start -->" + paper, d)).toThrow();
    expect(() => update(paper + "<!-- kdp:end -->", d)).toThrow();
  });
  it.each(["Quizkartenheft", "Arbeitsblättermappe"])(
    "requires two complete options and a reasoned recommendation for %s",
    (name) => {
      const d = readData(),
        p = d[name];
      for (const key of [
        "format",
        "seiten",
        "druck",
        "markt",
        "waehrung",
        "preisCent",
        "satzProzent",
        "druckCent",
        "fixCent",
      ]) {
        const missing = structuredClone(d);
        delete missing[name].varianten[0][key];
        expect(schema.safeParse(missing).success).toBe(false);
        const incomplete = structuredClone(d);
        delete incomplete.herkunft[key];
        expect(schema.safeParse(incomplete).success).toBe(false);
      }
      for (const change of [
        { id: "missing" },
        { grund: " " },
        { risiko: "" },
      ]) {
        expect(
          schema.safeParse({
            ...d,
            [name]: { ...p, empfehlung: { ...p.empfehlung, ...change } },
          }).success,
        ).toBe(false);
      }
      p.varianten.pop();
      expect(schema.safeParse(d).success).toBe(false);
    },
  );
  it("requires a dated source or explicit assumption", () => {
    const d = readData();
    delete d.herkunft.druckCent.stand;
    expect(schema.safeParse(d).success).toBe(false);
    d.herkunft.druckCent = { stand: "2026-12-29" };
    expect(schema.safeParse(d).success).toBe(false);
  });
});
