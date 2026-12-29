import {
  defaults,
  prefill,
  prompts,
  editMetadata,
} from "../src/publishing/defaults";
import { it, expect } from "vitest";
import { samples } from "../src/samples";
import { hash } from "../src/quality/audit";
import {
  newBook,
  publication,
  reconcile,
  metadataIssues,
  isbnValid,
} from "../src/publishing/model";
import { geometry, gutter, margins, fitsSpine } from "../src/publishing/kdp";
import { paginate } from "../src/publishing/paginate";
import {
  checkContent,
  revision,
  orderIssues,
} from "../src/publishing/preflight";
import { html } from "../src/publishing/export";
const p = samples(),
  b = newBook(p);
const selected = { id: p.cards[0].id, digest: hash(p.cards[0]) };
it("uses provider dimensions, mirrored edges and limits", () => {
  for (const [plan, n, w, h, spine, wrap] of [
    ["Q1", 100, 6, 9, 5.72008, 316.87008],
    ["A1", 120, 8.5, 11, 6.864096, 445.014096],
  ] as const) {
    for (const bleed of [true, false]) {
      const g = geometry({ ...b, plan, bleed }, n);
      expect(g.spine * 25.4).toBeCloseTo(spine, 6);
      expect(g.wrapWidth * 25.4).toBeCloseTo(wrap, 6);
      expect(g.width).toBe(w + (bleed ? 0.125 : 0));
      expect(g.height).toBe(h + (bleed ? 0.25 : 0));
      expect(margins(g, 4).left).toBe(bleed ? 0.375 : 0.25);
      expect(margins(g, 5).left).toBe(g.inside);
    }
  }
  expect([150, 151, 301, 501, 701].map(gutter)).toEqual([
    0.375, 0.5, 0.625, 0.75, 0.875,
  ]);
  for (const n of [22, 151, 830]) expect(() => geometry(b, n)).toThrow();
  expect(() => geometry({ ...b, plan: "A1" }, 592)).toThrow();
  expect(fitsSpine(geometry(b, 78), 10)).toBe(false);
  expect(fitsSpine(geometry(b, 80), 10)).toBe(false);
  expect(fitsSpine(geometry(b, 150), 100)).toBe(true);
  expect(fitsSpine(geometry(b, 150), 999)).toBe(false);
  expect(() => publication.parse({ ...b, ink: "colour" })).toThrow();
});
it("maps every pair and groups only simple workbook answers", () => {
  const cards = Array.from({ length: 84 }, (_, i) => ({
    ...p.cards[0],
    id: String(i),
    back: [],
    hints: [],
  }));
  const q = paginate(b, cards.slice(0, 48));
  expect(q.pages).toHaveLength(100);
  expect(q.refs[0]).toMatchObject({ question: 4, solution: 5 });
  const a = { ...b, plan: "A1" as const };
  expect(paginate(a, cards).pages).toHaveLength(120);
  const extended = paginate(a, [...cards, p.cards[0]]);
  expect(extended.pages.length % 2).toBe(0);
  expect(extended.refs[84].solution).toBeGreaterThan(
    extended.refs[83].solution,
  );
  expect(extended.refs[0].solution).toBeGreaterThan(extended.refs[84].question);
});
it("binds content, order and review to the source", () => {
  const book = { ...b, selection: [selected] };
  expect(reconcile(book, p)[0]).toEqual(p.cards[0]);
  for (const selection of [
    [],
    [selected, selected],
    [{ ...selected, id: "missing" }],
    [{ ...selected, digest: b.source }],
  ])
    expect(() => reconcile({ ...book, selection }, p)).toThrow();
  expect(() => reconcile(book, { ...p, cards: p.cards.slice(0, 1) })).toThrow(
    /mismatch/,
  );
  expect(revision(book, p)).not.toBe(revision({ ...book, bleed: true }, p));
  expect(() =>
    checkContent(
      { ...p.cards[0], question: { en: "[solution|bad]" } },
      p,
      book,
    ),
  ).toThrow(/Answer style/);
  expect(() =>
    checkContent({ ...p.cards[0], kind: "action" }, p, book),
  ).toThrow(/Unsupported/);
});
it("keeps pending identifiers distinct and escapes setup sheets", () => {
  expect(isbnValid("978-0-306-40615-7")).toBe(true);
  expect(isbnValid("9780306406156")).toBe(false);
  expect(metadataIssues({ ...b.metadata, isbnMode: "own" })).toContain(
    "Correct ISBN-13",
  );
  expect(metadataIssues({ ...b.metadata, isbnMode: "kdp-free" })).not.toContain(
    "Correct ISBN-13",
  );
  expect(html("</pre><script>&")).not.toContain("<script>");
});
it("checks publication prerequisites without mutating source decks", () => {
  const a = p.cards[0],
    next = { ...p.cards[1], prerequisites: a.objective };
  expect(orderIssues([a, next], p)).toEqual([]);
  expect(orderIssues([next, a], p).join()).toContain("absent earlier");
  expect(orderIssues([next], p).join()).toContain("Missing prerequisite");
  expect(revision(b, p, "review")).not.toBe(revision(b, p));
});
it("blocks literal answers on questions and visible hints only", () => {
  const c = p.cards[0];
  expect(() => checkContent({ ...c, question: c.answer }, p, b)).toThrow(
    /exposed/,
  );
  expect(() => checkContent({ ...c, hints: [c.answer] }, p, b)).toThrow(
    /exposed/,
  );
  expect(() =>
    checkContent({ ...c, hints: [c.answer], visible: 0 }, p, b),
  ).not.toThrow();
});
it("reserves full pages for multiline solutions", () => {
  const c = { ...p.cards[0], hints: [], back: [] };
  const plan = paginate({ ...b, plan: "A1" }, [
    c,
    { ...c, id: "2", answer: { en: "line\n".repeat(12) } },
    { ...c, id: "3" },
  ]);
  expect(new Set(plan.refs.map((r) => r.solution)).size).toBe(3);
});
it("retains the last exercise at the profile limit and rejects excess pages", () => {
  const cards = Array.from({ length: 409 }, (_, i) => ({
    ...p.cards[0],
    id: "item" + i,
  }));
  const plan = paginate(b, cards.slice(0, 408));
  expect(plan.pages).toHaveLength(828);
  expect(plan.refs.at(-1)).toMatchObject({ id: "item407", solution: 819 });
  expect(() => paginate(b, cards)).toThrow(/page count/);
});
it("covers every field without inventing rights, authors, identifiers or disclosures", () => {
  for (const plan of ["Q1", "A1"] as const)
    for (const language of ["de", "en"] as const) {
      const m = defaults({ plan, language });
      for (const [k, v] of Object.entries(m))
        expect(v || prompts[k as keyof typeof m]).toBeTruthy();
      expect(m.listPrice).toBe(plan === "Q1" ? "10.00" : "13.00");
      expect(m.title).toContain(language === "de" ? "Schach" : "Chess ");
      expect([m.author, m.isbn, m.categories, m.rights, m.territories]).toEqual(
        ["", "", "", "", ""],
      );
      expect(m.aiImages).toBe("pending");
      expect(metadataIssues(m)).toContain("Complete rights");
    }
});
it("updates only automatic fields and fills gaps in older settings on request", () => {
  const a = {
    ...b,
    metadata: { ...b.metadata, title: "Custom", subtitle: "" },
    automatic: b.automatic?.filter((k) => k !== "title" && k !== "subtitle"),
  };
  const edition = { plan: "A1", language: "de" } as const;
  const switched = prefill(a, edition);
  expect(switched.metadata.title).toBe("Custom");
  expect(switched.metadata.subtitle).toBe("");
  expect(switched.metadata.listPrice).toBe("13.00");
  const old = publication.parse({ ...a, automatic: undefined });
  expect(prefill(old, edition).metadata).toEqual(old.metadata);
  const filled = prefill(old, edition, true);
  expect(filled.metadata.subtitle).toBe("Das Arbeitsheft");
  expect(filled.metadata.title).toBe("Custom");
  expect(filled.automatic).toEqual(["subtitle"]);
});
it("renews draft suggestions and approval after switching an accepted edition", () => {
  const updated = prefill(
    { ...b, suggestionsAccepted: true },
    { language: "en", plan: "A1" },
  );
  expect(updated.suggestionsAccepted).toBe(false);
  expect(updated.metadata.backDescription).toContain("second section");
  expect(updated.metadata.listPrice).toBe("13.00");
});
it("never translates a German price into a different market or currency", () => {
  for (const key of ["marketplace", "currency", "priceBasis"] as const) {
    const changed = { ...b, ...editMetadata(b, key, "custom") };
    expect(changed.metadata.listPrice).toBe("");
    expect(
      prefill(changed, { plan: "A1", language: "en" }, true).metadata.listPrice,
    ).toBe("");
    const priced = { ...b, ...editMetadata(b, "listPrice", "19.95") };
    expect(editMetadata(priced, key, "custom").metadata.listPrice).toBe(
      "19.95",
    );
  }
});
