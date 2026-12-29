// Editorial guardrails for board terminology. Leave prose outside the board context alone.
export function wording(locale: string, raw: string) {
  const s = raw.replace(/\[[a-z]+\|([^\]]+)\]/g, "$1");
  if (/^de\b/i.test(locale)) {
    const prose = /englisch/i.test(s)
      ? s.replace(/„(?:knight|bishop|rook|pawn)“/gi, "")
      : s;
    if (
      /\b(?:Spalten?|rows?|columns?|files?|ranks?|knights?|bishops?|rooks?|queens?|pawns?)\b|\b[a-h][ -]?Reihe\b|\b[1-8]\.?[ -]?Linie\b|\bsenkrechte[nrms]? Reihe|\bwaagerechte[nrms]? Linie/i.test(
        prose,
      )
    )
      return "DE · Linie (a–h), Reihe (1–8). Check German chess terminology.";
  } else if (/^en\b/i.test(locale)) {
    if (
      /\b(?:rows?|columns?|Linien?|Reihen?)\b|\b[a-h]-rank\b|\b[1-8](?:st|nd|rd|th)?[ -]file\b|\bvertical ranks?|\bhorizontal files?/i.test(
        s,
      )
    )
      return "EN · file (a–h), rank (1–8). Check English chess terminology.";
  }
}

// Navigation labels are plain text. The adjacent card SVG carries the colors.
export function questionLabel(text: string) {
  return text.replace(/\[[a-z]+\|([^\]]+)\]/g, "$1");
}

const germanPieces: Record<string, string> = {
  k: "König",
  q: "Dame",
  r: "Turm",
  b: "Läufer",
  n: "Springer",
  p: "Bauer",
};
export function pieceLabel(piece: string) {
  if (piece === ".") return "leer";
  const key = piece.toLowerCase();
  return germanPieces[key] + (piece === key ? ", schwarz" : ", weiß");
}
