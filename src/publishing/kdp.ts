import type { BookPublication } from "./model";
export const rules = {
  checked: "2026-12-29",
  version: "KDP-white-1",
  sources: [
    "GVBQ3CMEQW3W2VL6",
    "G201953020",
    "G201097560",
    "G5HDYGP4BXLX4RUW",
  ].map((id) => "https://kdp.amazon.com/en_US/help/topic/" + id),
  spinePerPage: 0.002252,
  outerBleed: 0.125,
};
export function gutter(n: number) {
  return n <= 150
    ? 0.375
    : n <= 300
      ? 0.5
      : n <= 500
        ? 0.625
        : n <= 700
          ? 0.75
          : 0.875;
}
export function geometry(b: BookPublication, n: number) {
  const quiz = b.plan === "Q1",
    w = quiz ? 6 : 8.5,
    h = quiz ? 9 : 11,
    spine = n * rules.spinePerPage;
  if (!Number.isInteger(n) || n % 2 || n < 24 || n > (quiz ? 828 : 590))
    throw Error("Invalid page count for " + b.plan);
  return {
    rules,
    units: "in",
    pages: n,
    w,
    h,
    spine,
    width: w + (b.bleed ? 0.125 : 0),
    height: h + (b.bleed ? 0.25 : 0),
    inside: gutter(n),
    outside: b.bleed ? 0.375 : 0.25,
    wrapWidth: w * 2 + spine + 0.25,
    wrapHeight: h + 0.25,
    barcode: {
      x: 0.125 + w - 2.25,
      y: 0.125 + h - 1.45,
      width: 2,
      height: 1.2,
    },
  };
}
export type Geometry = ReturnType<typeof geometry>;
export function margins(g: Geometry, page: number) {
  return {
    left: page % 2 ? g.inside : g.outside,
    right: page % 2 ? g.outside : g.inside,
    top: g.outside,
    bottom: g.outside,
  };
}
export function fitsSpine(g: Geometry, lengthPt: number) {
  return (
    g.pages >= 80 &&
    (g.spine - 0.125) * 72 >= 10 &&
    lengthPt <= (g.h - 0.5) * 72
  );
}
