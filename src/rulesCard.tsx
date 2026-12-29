import type { ReactNode } from "react";
import banner from "./assets/rules-logo.png?inline";
import type { Card, Project } from "./model";

const intro = [
  "2–6 Personen  /  5 oder 10 Runden",
  "Grundspiel ohne Aktionskarten",
];
const note = [
  "Die Kartennummer ist keine Punktzahl.",
  "Spielpunkte und Lernfortschritt bleiben getrennt.",
];
const idea =
  "Erzähl oder zeichne deine Idee. Dafür gibt es einmalig 1 Punkt. Jede Idee zählt.";

export function rulesCard(
  c: Card,
  layout: Project["layout"],
  deck: Project["decks"][number] | undefined,
  back: boolean,
) {
  const target = deck?.target ?? "";
  const number = deck?.name.match(/^(\d{2}) · /)?.[1];
  const modes = c.answer.de?.split("\n").map((line) => line.split(" – "));
  const hasModes =
    modes?.length === 5 && modes.every((parts) => parts.length === 2);
  const heading = hasModes ? "Spielmodi" : "Dein Lernziel";
  const title = number ? `${heading} · Deck ${number}` : heading;
  const steps = c.question.de?.split("\n").map((line) => line.split(" – "));
  // Retain the free-text layout for earlier imports and unfinished edits.
  if (steps?.length !== 6 || steps.some((parts) => parts.length !== 2)) return;
  const { width, height, safe, bleed, logo } = layout;
  const x = safe + bleed,
    span = width - 2 * safe,
    bottom = height + bleed - safe;
  const ink = "#16223b",
    blue = "#184cad";
  const ctx = document.createElement("canvas").getContext("2d")!;
  const nodes: ReactNode[] = [];
  let overflow = false;
  let y = x + 12.6;
  function paragraph(value: string, size: number, bold = false, inset = 0) {
    const family = bold ? "StudioTitle" : "Studio";
    ctx.font = "100px " + family;
    const fits = (s: string) =>
      (ctx.measureText(s).width * size) / 100 <= span - inset;
    let line = "";
    function print() {
      nodes.push(
        <text
          key={nodes.length}
          x={x + inset}
          y={y + size}
          fontFamily={family}
          fontSize={size}
          fill={ink}
        >
          {line}
        </text>,
      );
      y += size * 1.16;
    }
    for (const word of value.split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (line && !fits(next)) {
        print();
        line = word;
      } else line = next;
      if (!fits(word)) overflow = true;
    }
    print();
  }
  if (back && hasModes) {
    paragraph(title, 3.8, true);
    for (const [label, body] of modes) {
      y += 0.8;
      paragraph(label, 2.52, true, 2.6);
      nodes.push(
        <rect
          key={nodes.length}
          x={x}
          y={y - 2.27}
          width="1.65"
          height="1.65"
          rx=".33"
          fill={blue}
        />,
      );
      paragraph(body, 2.07, false, 2.6);
    }
    y += 1.3;
    nodes.push(
      <path
        key="line"
        d={`M${x} ${y}h${span}`}
        stroke="#95a7c3"
        strokeWidth=".2"
      />,
    );
    y += 0.7;
    paragraph("Fantasiekarte", 2.4, true);
    paragraph(idea, 2.04);
    y += 0.6;
    paragraph("Abschlusstest", 2.4, true);
    paragraph(c.explanation.de ?? "", 2.04);
  } else if (back) {
    paragraph(title, 3.6, true);
    paragraph(target, 2.52);
    for (const [heading, body] of [
      ["Vor dem Spiel", (c.answer.de ?? "").split("\n")[0]],
      ["Nach dem Zug", (c.answer.de ?? "").split("\n").slice(1).join(" ")],
      ["Fantasiekarte", idea],
      ["Abschlusstest", c.explanation.de ?? ""],
    ]) {
      if (!body) continue;
      y += 1.55;
      paragraph(heading, 2.7, true);
      paragraph(body, 2.32);
    }
  } else {
    paragraph("Spielregeln", 4, true);
    for (const line of intro) paragraph(line, 2.18);
    for (const [i, [heading, body]] of steps.entries()) {
      y += 0.86;
      nodes.push(
        <g data-step={i + 1} key={nodes.length}>
          <rect
            x={x}
            y={y + 0.35}
            width="4.65"
            height="4.65"
            rx=".9"
            fill={blue}
          />
          <text
            x={x + 2.325}
            y={y + 3.55}
            textAnchor="middle"
            fill="white"
            fontSize="2.55"
            fontFamily="StudioTitle"
          >
            {i + 1}
          </text>
        </g>,
      );
      paragraph(heading, 2.45, true, 6.35);
      paragraph(body, 2, false, 6.35);
    }
    y = Math.max(y + 1, bottom - 5.8);
    nodes.push(
      <path
        key="line"
        d={`M${x} ${y}h${span}`}
        stroke="#95a7c3"
        strokeWidth=".2"
      />,
    );
    y += 0.9;
    for (const line of note) paragraph(line, 2.02);
  }
  const src = logo || banner;
  const description = back
    ? [
        title,
        hasModes ? "" : target,
        c.answer.de,
        "Fantasiekarte",
        idea,
        "Abschlusstest",
        c.explanation.de,
      ]
    : ["Spielregeln", ...intro, c.question.de, ...note];
  return {
    overflow: overflow || y > bottom,
    description: description.join(" "),
    content: (
      <g data-side="rules">
        <rect width="100%" height="100%" fill="white" />
        <path d={`M${x} ${x + 2}l2 -2h${span - 4}l2 2v9H${x}Z`} fill={blue} />
        <image
          x={x + 2}
          y={x}
          width={span - 4}
          height="11"
          href={src}
          xlinkHref={src}
          preserveAspectRatio="xMidYMid meet"
        />
        {nodes}
      </g>
    ),
  };
}
