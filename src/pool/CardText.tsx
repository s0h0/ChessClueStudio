import { label, sets, type Exercise, type Lang } from "./catalogue";

const references =
  /\b(?:[a-h][1-8]|König|Dame|Turm|Läufer|Springer|Bauer|Bauern|Matt|Patt|Könige|king|queen|rook|bishop|knight|pawn|pawns|checkmate|stalemate)\b/giu;

export function splitCopy(raw: string) {
  const clean = (s: string) =>
    s
      .replace(/<[^>]*>/g, "")
      .replace(/##x?T/g, "")
      .trim();
  const [question, tail = ""] = raw.split("##T");
  return { question: clean(question), hint: clean(tail.split("##xT")[0]) };
}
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
  text = splitCopy(text).question;
  const phrases = answers
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = phrases.length
    ? new RegExp(
        "(?<![\\p{L}\\p{N}])(?:" +
          phrases.join("|") +
          ")(?![\\p{L}\\p{N}])|" +
          references.source,
        "giu",
      )
    : references;
  const parts = [];
  let at = 0;
  for (const match of text.matchAll(pattern)) {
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
