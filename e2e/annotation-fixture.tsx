import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Diagram } from "../src/board";
import { scene, empty } from "../src/model";
import { pool } from "../src/pool/catalogue";
import { Question } from "../src/pool/Player";
import { CardText } from "../src/pool/CardText";
import { FeedbackSession } from "../src/feedback";
import { jsPDF } from "jspdf";
import "svg2pdf.js";

const example = structuredClone(pool.find((e) => e.format === "fact")!);
example.card.question.en =
  'Who starts a game of chess with the first move?  ##T Think about the two colors of the chess pieces. ##xT<script>alert(1)</script><img src=x onerror="alert(1)">';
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
function Demo() {
  const [done, set] = useState(false);
  return (
    <FeedbackSession>
      <Question
        e={example}
        lang="en"
        submit={() => {}}
        help
        reveal={done ? example.solutions[0] : undefined}
      />
      <button onClick={() => set(true)}>Reveal</button>
      {done && (
        <section>
          <p>
            <CardText text="White moves first." answers={["White"]} />
          </p>
          <p>
            <CardText
              text="white king and white kingside"
              answers={["white king"]}
            />
          </p>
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
