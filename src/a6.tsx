import type { Card } from "./model";
import copy from "./a6Rules.json";
import story from "./a6Story.json";

const originals = { rules: copy, story };
export type Insert = keyof typeof originals;

// Fixed illustrations and text must stay in sync. Edited inserts use the
// typeset layout and are never collapsed into the shared print pair.
export function insertKind(c: Card, lang: string): Insert | undefined {
  if (lang !== "de" || c.kind !== "rules") return;
  return (["rules", "story"] as const).find((key) => {
    const text = originals[key];
    return (
      c.question.de === text.question &&
      c.answer.de === text.answer &&
      c.explanation.de === text.explanation
    );
  });
}
// Keep custom story copy distinct from the instructional rules form.
export function isStory(c: Card) {
  return (
    c.kind === "rules" &&
    (c.objective === "Geschichtenkarte" || /^M\d{2}-mini-story$/.test(c.id))
  );
}
export function insertName(kind: Insert) {
  return kind === "story" ? "Geschichtenkarte" : "Regelkarte";
}
export function insertArt(kind: Insert, back: boolean) {
  return (
    "./ChessClue-" +
    insertName(kind) +
    "-A6-" +
    (back ? 2 : 1) +
    (kind === "story" ? ".jpg" : ".png")
  );
}
export function insertText(kind: Insert, back: boolean): string[] {
  return kind === "story"
    ? (back ? story.answer + "\n" + story.explanation : story.question).split(
        "\n",
      )
    : back
      ? [
          "Spielmodi",
          "Wie wollt ihr heute spielen?",
          copy.answer,
          "Fantasiekarte",
          "Erzähl oder zeichne deine Idee für 1 Punkt.",
          "Abschlusstest",
          copy.explanation,
        ]
      : [
          "Spielregeln",
          "2–6 Personen · 5 oder 10 Runden",
          copy.question,
          "Grundspiel ohne Aktionskarten",
        ];
}
export function a6Face(kind: Insert, back: boolean) {
  const description = insertText(kind, back);
  return {
    overflow: false,
    svg: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={back ? "Back" : "Front"}
        aria-description={description.join(" ")}
        width="420"
        height="592"
        viewBox="0 0 105 148"
      >
        <g data-side={kind} data-format="A6">
          <title>{description[0]}</title>
          <desc>{description.slice(1).join(" ")}</desc>
          <image href={insertArt(kind, back)} width="105" height="148" />
        </g>
      </svg>
    ),
  };
}
