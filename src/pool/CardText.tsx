import { label, sets, type Exercise, type Lang } from "./catalogue";

const references =
  /\b(?:[a-h][1-8]|König|Dame|Turm|Läufer|Springer|Bauer|Bauern|Matt|Patt|Könige|king|queen|rook|bishop|knight|pawn|pawns|checkmate|stalemate)\b/giu;

// Highlight only references already present in the copy. Never infer the
// truth of a statement from its words (especially on true/false cards).
export function CardText({
  text,
  answers = [],
}: {
  text: string;
  answers?: string[];
}) {
  const correct = new Set(answers.map((s) => s.toLowerCase()));
  const parts = [];
  let at = 0;
  for (const match of text.matchAll(references)) {
    const word = match[0],
      i = match.index;
    parts.push(text.slice(at, i));
    parts.push(
      <span
        key={i}
        className={
          correct.has(word.toLowerCase()) ? "card-term right" : "card-term"
        }
      >
        {word}
      </span>,
    );
    at = i + word.length;
  }
  return (
    <>
      {parts}
      {text.slice(at)}
    </>
  );
}

export function AnswerText({
  value,
  lang,
  format,
}: {
  value: string;
  lang: Lang;
  format: Exercise["format"];
}) {
  const tokens = value.split(" ");
  // Unordered sets don't represent a sequence of moves.
  if (sets.includes(format))
    return (
      <>
        {tokens.map((s, i) => (
          <span key={i}>
            {i > 0 ? ", " : ""}
            {s}
          </span>
        ))}
      </>
    );
  return <>{label(value, lang)}</>;
}
