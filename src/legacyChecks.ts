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
      const [start, end] = entry.split(",");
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
      if (
        parts.length % 2 ||
        parts.some((s, i) => (i % 2 ? !s.trim() : !/^[a-h][1-8]$/.test(s)))
      )
        errors.push("Invalid " + colors);
    }
    if (
      raw[styles]
        ?.split("##")
        .some((s) => s && !/^[a-h][1-8],,border(?:,.*)?$/.test(s))
    )
      errors.push("Unsupported " + styles + " · review piece appearance");
  }
  return errors;
}
