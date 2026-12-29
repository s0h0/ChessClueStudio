import { it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import pack from "../src/worksheets/catalogue.json";
import source from "../design/worksheets/mini-01.json";
import sets from "../src/cardSets.json";
import { publicRoute, navTarget, menu } from "../src/routes";

it("keeps worksheet scope aligned with the printed objective and generated files", () => {
  expect(pack.objective).toBe(sets[0].target);
  expect(pack.deckId).toBe(sets[0].id);
  expect(pack.revision).toBe(source.revision);
  expect(pack.sheets.map(s => s.id)).toEqual(source.sheets.map(s => s.id));
  expect(pack.sheets).toHaveLength(5);
  expect(pack.documents.map(d => d.pages)).toEqual([5,5,1]);
  for (const doc of pack.documents) {
    const bytes=readFileSync("public/"+pack.base+doc.file);
    expect(bytes.subarray(0,5).toString()).toBe("%PDF-");
    expect(bytes.subarray(-10).toString()).toContain("%%EOF");
  }
  for (const sheet of pack.sheets) {
    expect(existsSync("public/"+pack.base+sheet.file)).toBe(true);
    expect(existsSync("public/"+pack.base+sheet.preview)).toBe(true);
    expect(sheet).not.toHaveProperty("answer");
    expect(sheet.tasks.every(t=>!("answer" in t))).toBe(true);
  }
});

it("adds a dedicated route without redirecting learning, invitations or scoring", () => {
  expect(menu).toContainEqual(["#arbeitsblaetter","Arbeitsblätter"]);
  expect(publicRoute("#arbeitsblaetter")).toBe("#arbeitsblaetter");
  expect(navTarget("#arbeitsblaetter")).toBe("#arbeitsblaetter");
  expect(publicRoute("#spielen/raum/ABC234")).toBe("#spielen/raum/ABC234");
  expect(publicRoute("#learn/start")).toBe("#learn");
});
