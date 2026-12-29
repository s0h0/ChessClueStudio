import type { Card } from "./model";
import copy from "./a6Rules.json";

// Only the approved text uses the fixed artwork. Custom edits stay editable
// and are rendered by the existing typeset rules layout.
export function isA6(c: Card, lang: string) {
  return (
    lang === "de" &&
    c.kind === "rules" &&
    c.question.de === copy.question &&
    c.answer.de === copy.answer &&
    c.explanation.de === copy.explanation
  );
}
export function ruleArt(back: boolean) {
  return "./ChessClue-Regelkarte-A6-" + (back ? 2 : 1) + ".png";
}
export function a6Face(back: boolean) {
  const title = back ? "Spielmodi" : "Spielregeln";
  const description = back
    ? [
        title,
        "Wie wollt ihr heute spielen?",
        copy.answer,
        "Fantasiekarte",
        "Erzähl oder zeichne deine Idee für 1 Punkt.",
        "Abschlusstest",
        copy.explanation,
      ]
    : [
        title,
        "2–6 Personen · 5 oder 10 Runden",
        copy.question,
        "Grundspiel ohne Aktionskarten",
      ];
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
        <g data-side="rules" data-format="A6">
          <title>{title}</title>
          <desc>{description.slice(1).join(" ")}</desc>
          <image href={ruleArt(back)} width="105" height="148" />
        </g>
      </svg>
    ),
  };
}
