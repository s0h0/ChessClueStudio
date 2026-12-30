import type { BookPublication } from "./model";
export const rules = {
  checked: "2026-12-30",
  version: "KDP-white-color-2",
  sources: [
    "GVBQ3CMEQW3W2VL6",
    "G201953020",
    "G201097560",
    "G5HDYGP4BXLX4RUW",
    "G201857950",
    "GX56BFPW4BKNPGFW",
  ].map((id) => "https://kdp.amazon.com/en_US/help/topic/" + id),
  spinePerPage: 0.002252,
  premiumSpinePerPage: 0.002347,
  outerBleed: 0.125,
};
export const quizTrims = {
  "5x8": [5, 8],
  "5.5x8.5": [5.5, 8.5],
  "6x9": [6, 9],
} as const;
export const inkLabels = {
  black: "Black ink on white paper",
  "standard-color": "Standard color on white paper",
  "premium-color": "Premium color on white paper",
} as const;
export function pageLimits(b: BookPublication) {
  return b.ink === "standard-color"
    ? { min: 72, max: 600 }
    : { min: 24, max: b.plan === "Q1" ? 828 : 590 };
}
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
  const [w, h] = b.plan === "Q1" ? quizTrims[b.quizTrim ?? "6x9"] : [8.5, 11];
  const limits = pageLimits(b),
    spinePerPage =
      b.ink === "premium-color"
        ? rules.premiumSpinePerPage
        : rules.spinePerPage,
    spine = n * spinePerPage;
  if (!Number.isInteger(n) || n % 2 || n < limits.min || n > limits.max)
    throw Error(
      `Invalid page count for ${b.plan} / ${inkLabels[b.ink]}: ${n} pages; allowed ${limits.min}–${limits.max}. Change the selection or ink type.`,
    );
  return {
    rules,
    units: "in",
    pages: n,
    w,
    h,
    spine,
    spinePerPage,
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
