import { CardText } from "./pool/CardText";
import { useState, useRef } from "react";
import { face } from "./layout";
import { samples } from "./samples";

const deck = samples();
const turns = [
  { id: "CC-001", options: ["c4", "d5", "d4", "e4"], correct: "d4" },
  {
    id: "CC-002",
    options: ["Springer", "Läufer", "Dame", "Turm"],
    correct: "Springer",
  },
];
const points = (n: number) => (n === 1 ? "1 Punkt" : n + " Punkte");
type Stage = "start" | "answer" | "turn" | "count" | "result" | "finish";

export function Practice() {
  const [stage, setStage] = useState<Stage>("start");
  const [scores, record] = useState<number[]>([]);
  const [answer, choose] = useState("");
  const [retry, hint] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const index =
    stage === "result" || stage === "finish"
      ? scores.length - 1
      : scores.length;
  const turn = turns[index];
  const card = deck.cards.find((c) => c.id === turn.id)!;
  const bulbs = card.editions.find((e) => e.deck === "basics")!.points;
  const earned = answer === turn.correct ? 1 : 0;
  const back = ["count", "result", "finish"].includes(stage);
  const total = scores.reduce((a, b) => a + b, 0);
  function go(next: Stage) {
    hint(false);
    setStage(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest("section")?.scrollIntoView();
    });
  }
  function reset() {
    record([]);
    choose("");
    go("start");
  }
  const titles = {
    start: "Deine ersten zwei Karten",
    answer: card.question.de,
    turn: answer ? "Deine Antwort ist „" + answer + "“" : "Du hast gepasst",
    count: earned
      ? "Richtig! Du behältst die Karte."
      : "Lege die Karte zum Üben beiseite.",
    result: points(earned) + " für diese Karte",
    finish: total + " von " + turns.length + " Punkten",
  };
  return (
    <section id="proberunde" aria-label="Interaktive Kartenanleitung">
      <div
        className="practice-table"
        role="img"
        aria-label={
          back
            ? bulbs === 1
              ? "Eine Glühbirne"
              : bulbs + " Glühbirnen"
            : index === 0
              ? "Brett mit einem weißen Springer auf der vierten Linie und vierten Reihe"
              : "Frage mit vier Antworten"
        }
      >
        <div key={turn.id + back} className="practice-face">
          {face(card, deck, "de", "basics", back).svg}
        </div>
      </div>
      <div className="practice-copy">
        <div className="practice-meta">
          <small>Proberunde · Karte {index + 1}/2</small>
          <b>{points(total)}</b>
        </div>
        <h3 ref={heading} tabIndex={-1}>
          {titles[stage]}
        </h3>
        {stage === "start" && (
          <>
            <p>
              Lege das Grunddeck mit dem Fragezeichen nach oben. Beginne bei 001
              und mische erst beim Wiederholen.
            </p>
            <p>
              Am Tisch spielt ihr reihum fünf oder zehn Runden. Hier übst du
              allein mit zwei Karten.
            </p>
            <button className="cta" onClick={() => go("answer")}>
              Erste Karte ziehen
            </button>
          </>
        )}
        {stage === "answer" && (
          <>
            <p>Lass dir die Frage vorlesen. Antworte oder passe.</p>
            <div className="practice-options">
              {[...turn.options, ""].map((label) => (
                <button
                  key={label}
                  className={label ? "" : "practice-pass"}
                  onClick={() => {
                    choose(label);
                    go("turn");
                  }}
                >
                  {label || "Passen"}
                </button>
              ))}
            </div>
          </>
        )}
        {stage === "turn" && (
          <>
            <p>
              Prüfe deine Antwort auf der Seite mit dem Häkchen. Bei einer
              Herausforderung darf nach einer falschen Antwort oder beim Passen
              zuerst die andere Person antworten.
            </p>
            <button className="cta" onClick={() => go("count")}>
              Karte umdrehen
            </button>
          </>
        )}
        {stage === "count" && (
          <>
            <p>
              <CardText text={card.answer.de} answers={[turn.correct]} />{" "}
              <CardText text={card.explanation.de} answers={[turn.correct]} />
            </p>
            <p>Wie viele Punkte bekommst du für diese Karte?</p>
            <div className="practice-options practice-values">
              {[0, 1, 2].map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    if (n !== earned) return hint(true);
                    record([...scores, n]);
                    go("result");
                  }}
                >
                  {points(n)}
                </button>
              ))}
            </div>
            <div role="status">
              {retry &&
                (earned
                  ? "Jede richtige Antwort bringt 1 Punkt. Die Glühbirnen zählen nur beim Üben."
                  : "Für Passen oder eine falsche Antwort gibt es keine Punkte.")}
            </div>
          </>
        )}
        {stage === "result" && (
          <>
            <p>
              {earned
                ? "Richtig gibt immer 1 Punkt. Die Glühbirnen zeigen die Übungssterne."
                : "Nur richtige Antworten zählen."}{" "}
              Am Tisch ist jetzt die nächste Person dran. Wenn alle einmal
              regulär dran waren, endet die Runde.
            </p>
            <button
              className="cta"
              onClick={() => go(index ? "finish" : "answer")}
            >
              {index ? "Zur Auswertung" : "Karte 002 ziehen"}
            </button>
          </>
        )}
        {stage === "finish" && (
          <>
            <p>
              Karte 001 brachte dir {points(scores[0])}, Karte 002 brachte dir{" "}
              {points(scores[1])}.
            </p>
            <p>
              Am Tisch gewinnt die höchste Summe. Bei Gleichstand teilt ihr den
              Sieg.
            </p>
          </>
        )}
        {stage !== "start" && (
          <button className="practice-reset" onClick={reset}>
            {stage === "finish" ? "Noch einmal spielen" : "Von vorn"}
          </button>
        )}
      </div>
    </section>
  );
}
