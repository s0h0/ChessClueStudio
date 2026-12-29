import { splitCopy as parseCopy } from "../legacyCopy";
export function splitCopy(raw: string) {
  const { question, hints } = parseCopy(raw);
  return { question, hint: hints[0] ?? "" };
}
import { label, sets, type Exercise, type Lang } from "./catalogue";

const references =
  /\b(?:[a-h][1-8]|König|Dame|Turm|Läufer|Springer|Bauer|Bauern|Matt|Patt|Könige|king|queen|rook|bishop|knight|pawn|pawns|checkmate|stalemate)\b/giu;

// Answers are supplied only in the revealed state. Longest whole phrase wins.
export function CardText({
  text,
  answers = [],
}: {
  text: string;
  answers?: string[];
}) {
  const source = splitCopy(text).question;
  const tokens = [
    ...new Set(answers.map((x) => x.trim()).filter(Boolean)),
  ].sort((a, b) => b.length - a.length);
  const escaped = tokens.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = escaped.length
    ? new RegExp(
        "(?<![\\p{L}\\p{N}_])(" +
          escaped.join("|") +
          ")(?![\\p{L}\\p{N}_])|" +
          references.source,
        "giu",
      )
    : references;
  let at = 0;
  const parts = [];
  for (const match of source.matchAll(pattern)) {
    const i = match.index;
    parts.push(
      source.slice(at, i),
      <span
        key={i}
        className={escaped.length && match[1] ? "card-term right" : "card-term"}
      >
        {match[0]}
      </span>,
    );
    at = i + match[0].length;
  }
  return (
    <>
      {parts}
      {source.slice(at)}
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
