import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Diagram } from "../src/board";
import { scene, empty } from "../src/model";
import { pool } from "../src/pool/catalogue";
import { Question } from "../src/pool/Player";
import { face } from "../src/layout";
import { proof } from "../src/pdf";
import { diagrams } from "../src/learning/decks";
import { FeedbackSession } from "../src/feedback";
import { jsPDF } from "jspdf";
import "svg2pdf.js";

const example = structuredClone(pool.find((e) => e.format === "fact")!);
example.card.question.en =
  'Who starts a game of chess with the first move?  ##T Think about the two colors of the chess pieces. ##xT<script>alert(1)</script><img src=x onerror="alert(1)">';
example.card.hints = [
  { en: "Think about the two colors of the chess pieces." },
  { en: "Which side has the first turn?" },
];
example.card.options = [
  { id: "white", correct: true, text: { en: "White" } },
  { id: "black", correct: false, text: { en: "Black" } },
];
example.solutions = ["white"];
example.card.explanation.en = "White moves first.";
const phrase = structuredClone(example);
phrase.card.options[0].text.en = "white king";
phrase.card.explanation.en = "white king and white kingside";
const b = scene();
b.coordinates = false;
b.marks = [
  { role: "focus", shape: "square", from: "d5", stage: 0 },
  { role: "solution", shape: "arrow", from: "e2", to: "e4", stage: 4 },
  { role: "defense", shape: "bent", from: "b1", to: "c3", stage: 4 },
  { role: "threat", shape: "arrow", from: "f6", to: "d7", stage: 4 },
  { role: "threat", shape: "arrow", from: "f6", to: "h7", stage: 4 },
  { role: "solution", shape: "arrow", from: "e4", to: "e2", stage: 4 },
];
const project = diagrams();
project.cards = project.cards.slice(0, 2);
for (const c of project.cards) {
  const orientation = c.front[0].orientation;
  c.front = [{ ...b, orientation, marks: b.marks.slice(0, 1) }];
  c.back = [{ ...b, orientation, marks: b.marks.slice(0, 2) }];
  c.answer = { de: "e2–e4", en: "e2–e4" };
  c.hints = [{ de: "Bauer", en: "Pawn" }];
  c.visible = 0;
}
const deck = project.decks[0].id;
function Demo() {
  const [response, set] = useState<string>();
  const done = response !== undefined;
  return (
    <FeedbackSession>
      <Question e={example} lang="en" submit={set} help reveal={response} />
      {done && (
        <section>
          <Question e={phrase} lang="en" reveal="white" submit={() => {}} />
          <div id="print">
            {project.cards.map((c) => (
              <div key={c.id}>
                {face(c, project, "en", deck, false, true).svg}
                {face(c, project, "en", deck, true, true).svg}
              </div>
            ))}
          </div>
        </section>
      )}
      {(["white", "black"] as const).map((orientation) => (
        <svg
          key={orientation}
          id={orientation}
          width="400"
          height="400"
          viewBox="0 0 8 8"
        >
          <Diagram
            size={8}
            board={{ ...b, orientation }}
            palette={empty().layout.palette}
            stage={done ? 4 : 0}
          />
        </svg>
      ))}
    </FeedbackSession>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
Object.assign(window, {
  printProof: () => proof(project, project.cards, "en", deck, "Alternating"),
  async raster(id: string) {
    const doc = new jsPDF({ unit: "pt", format: [400, 400] });
    await doc.svg(document.getElementById(id) as unknown as SVGSVGElement, {
      x: 0,
      y: 0,
      width: 400,
      height: 400,
    });
    return doc.output("datauristring").split(",")[1];
  },
});
