import { legacyRole, pieceOpacity } from "./annotations.ts";
// Fields that cannot be represented faithfully by the current board model.
export function annotationProblems(raw: Record<string, string>) {
  const errors: string[] = [];
  for (const [fen, arrows, colors, styles] of [
    ["QuestionFEN", "QuestionArrow", "QuestionFENcoloring", "QuestionFenStyle"],
    ["AnswearFEN", "AnswerArrow", "AnswearFENcoloring", "AnswerFenStyle"],
  ]) {
    if (!raw[fen] && (raw[arrows] || raw[colors] || raw[styles]))
      errors.push("Annotations without " + fen);
    for (const entry of (raw[arrows] || "").split("##").filter(Boolean)) {
      if (/^coordinates(?:_notationLarge)?,x,x,x,x$/.test(entry)) continue;
      const [start, end, color] = entry.split(",");
      if (color && !legacyRole(color))
        errors.push("Unknown arrow color in " + arrows);
      if (
        !/^[a-h][1-8]x?,[a-h][1-8]x?,[a-zA-Z]+(?:,\d+,\d+)?$/.test(entry) ||
        start.slice(0, 2) === end.slice(0, 2)
      ) {
        errors.push("Invalid " + arrows);
        break;
      }
    }
    if (raw[colors]) {
      const parts = raw[colors].replace(/#$/, "").split("#");
      if (parts.some((x, i) => i % 2 && !legacyRole(x)))
        errors.push("Unknown square color in " + colors);
      if (
        parts.length % 2 ||
        parts.some((s, i) => (i % 2 ? !s.trim() : !/^[a-h][1-8]$/.test(s)))
      )
        errors.push("Invalid " + colors);
    }
    for (const rule of (raw[styles] || "").split("##")) {
      const [, , kind, style] = rule.split(",");
      if (
        kind === "border" &&
        style &&
        !legacyRole(style.trim().split(/\s+/).at(-1)!)
      )
        errors.push("Unknown border color in " + styles);
    }
    for (const sq of Object.keys(pieceOpacity(raw[styles]))) {
      const expanded = raw[fen]
        ?.split(" ")[0]
        .replace(/[1-8]/g, (x) => ".".repeat(+x))
        .replaceAll("/", "");
      const piece =
        expanded?.[(8 - Number(sq[1])) * 8 + "abcdefgh".indexOf(sq[0])];
      if (!piece || piece === ".")
        errors.push("Invalid opacity target in " + styles);
    }
    if (
      raw[styles]
        ?.split("##")
        .some(
          (s) =>
            s &&
            !Object.keys(pieceOpacity(s)).length &&
            !/^[a-h][1-8],,border(?:,.*)?$/.test(s),
        )
    )
      errors.push("Unsupported " + styles + " · review piece appearance");
  }
  return errors;
}
