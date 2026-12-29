import { Shop } from "./Shop";
import { CardText } from "./pool/CardText";

import guide from "./ChessClue-Spielanleitung.pdf?url";
import { FeedbackSession, CardFeedback } from "./feedback";
import { lazy, Suspense } from "react";
const CardSets = lazy(() => import("./CardSets"));
const CardGame = lazy(() => import("./CardGame"));
const Worksheets = lazy(() => import("./worksheets/Worksheets"));
const Academy = lazy(() =>
  import("./learning/Academy").then((m) => ({ default: m.Academy })),
);
import { Arena } from "./arena";
import unicorn from "./assets/unicorn.png";
import { useEffect, useState } from "react";

import { ArrowRight, Lightbulb, BookOpen, RotateCcw, X } from "lucide-react";
import { PlayBoard } from "./PlayBoard";
import { empty, scene } from "./model";
import { samples } from "./samples";
import { face } from "./layout";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "./worksheets/worksheets.css";

import { puzzles, trialBoard, trialMarks } from "./trial";
const colors = empty().layout.palette;
const palette = { ...colors, solution: colors.correct };
function Try() {
  const [index, next] = useState(0),
    [picked, set] = useState<string[]>([]),
    [hint, show] = useState(false),
    [result, check] = useState("");
  const t = puzzles[index],
    board = trialBoard(index),
    done = result === "ok" || result === "show";

  const choose = (s: string) => {
    if (!done) {
      const current = result === "retry" ? [] : picked;
      const fields = current.includes(s)
        ? current.filter((v) => v !== s)
        : [...current, s];
      set(fields);
      check(
        fields.length < t.targets.length
          ? ""
          : t.targets.every((v) => fields.includes(v))
            ? "ok"
            : "retry",
      );
    }
  };
  board.marks = trialMarks(index, done ? undefined : picked);
  return (
    <section id="probieren" className="try">
      <div>
        <a
          href="#spielen"
          aria-label="Beenden"
          title="Beenden"
          className="play-icon trial-exit"
        >
          <X />
        </a>
        <small>
          Probekarte {index + 1} / 3 · {t.name}
        </small>
        <h2>
          <CardText text={t.q} answers={done ? t.targets : []} />
        </h2>
        <p>
          {index === 1
            ? "Wähle zwei besetzte Felder. Das zweite Feld schließt die Antwort ab."
            : "Wähle ein Feld auf dem Brett."}{" "}
          {index < 2 ? "Vereinfachtes Übungsbild." : "Weiß am Zug."}
        </p>
        <div className="controls">
          {!done && (
            <>
              <button
                className="play-icon"
                aria-label="Tipp"
                title="Tipp"
                aria-pressed={hint}
                onClick={() => show(!hint)}
              >
                <Lightbulb />
              </button>
              <button onClick={() => check("show")}>Auflösen</button>
            </>
          )}
          {done && (
            <button
              autoFocus
              className="cta"
              onClick={() => {
                set([]);
                show(false);
                check("");
                next((index + 1) % 3);
              }}
            >
              {index === 2 ? (
                <>
                  <RotateCcw size={18} /> Noch einmal
                </>
              ) : (
                <>
                  Nächste Karte <ArrowRight size={18} />
                </>
              )}
            </button>
          )}
        </div>
        <div aria-live="polite">
          {hint && result !== "retry" && !done && <p>{t.hint}</p>}
          {result === "retry" && <p>Versuch es noch einmal. {t.hint}</p>}
          {done && (
            <p>
              <b>{result === "ok" ? "Richtig!" : "Lösung"}</b>{" "}
              <span className="answer-token right">{t.targets.join(", ")}</span>{" "}
              <CardText text={t.ex} answers={t.targets} />
            </p>
          )}
        </div>
        <CardFeedback id={"trial." + index} />
      </div>
      <svg
        className="demo"
        viewBox="-.72 -.03 8.78 8.78"
        aria-label="Übungsbrett"
      >
        <PlayBoard
          key={index}
          board={board}
          stage={done ? 4 : 0}
          palette={palette}
          select={done ? undefined : choose}
        />
      </svg>
    </section>
  );
}
const steps = [
  [
    "Vorbereiten",
    "Ein Deck reicht für alle. Lest bei den Mini-Decks die Geschichte und legt die letzten vier Karten für den Abschlusstest beiseite. Spielt die Aufgaben der Reihe nach. Mischt erst zum Wiederholen. Legt die Karten mit dem Fragezeichen nach oben. Vereinbart fünf oder zehn Runden und ob zusätzliche Tipps erlaubt sind.",
  ],
  [
    "Rätseln",
    "Reihum liest jemand der aktiven Person die oberste Frage vor. Die Rückseite bleibt verdeckt. Nennt eure Antwort oder passt. Bei einer Herausforderung wartet ihr auch die zweite Antwort ab.",
  ],
  [
    "Auflösen",
    "Dreht die Karte zum Häkchen um und lest die Erklärung. Wer richtig liegt, behält die Karte. Jede richtige Antwort zählt 1 Punkt, eine eigene Fantasieidee ebenfalls. Bei einem Fehler oder beim Passen gibt es 0 Punkte. Die Glühbirnen zählen nur beim Üben.",
  ],
  [
    "Auswerten",
    "Nach gleich vielen regulären Zügen gewinnt die höchste Summe. Bei Gleichstand teilt ihr den Sieg. Reicht ein Deck nicht mehr für alle, zählt nur bis zur letzten vollständigen Runde.",
  ],
];
const actions = [
  [
    "Doppelte Punkte",
    "Verdopple die nächste richtige Antwort auf eine eigene Frage einmal. Das gilt auch für eine Zusatzfrage, aber nie für eine Herausforderung. Aus einem Punkt werden zwei. Fantasieideen zählen immer nur einmal. Zwei Verdopplungen lassen sich nicht kombinieren.",
  ],
  [
    "Zusatzfrage",
    "Ziehe eine weitere Frage aus deinem Deck. Überspringe dabei Aktionskarten.",
  ],
  [
    "Tipp verschenken",
    "Biete einer anderen Person einen verdeckten Tipp an. Die vorlesende Person verrät nur den Tipp.",
  ],
  [
    "Herausforderung",
    "Kündige sie vor der nächsten Frage an. Antwortet die nächste Person falsch oder passt sie, darfst du für die Punkte antworten. Die Lösung bleibt bis dahin verdeckt. Nur im Wettbewerb.",
  ],
  [
    "Gemeinsam",
    "Löst eine Frage als Team. Zählt die Punkte einmal, ohne Verdopplung. Nur im kooperativen Spiel.",
  ],
];
function Rules() {
  return (
    <article id="regeln">
      <small>Spielanleitung · Testfassung</small>
      <h2>So spielt ihr ChessClue online</h2>
      <Try />

      <h3>An einem Gerät</h3>
      <p>
        Zwei bis sechs Personen spielen abwechselnd. Wählt pro Person ein Thema
        und reicht das Gerät erst nach der Auflösung weiter. Die nächste Aufgabe
        bleibt bis zum Antippen verborgen. Jede Runde ist für alle gleich viel
        wert, von einem bis zu fünf Punkten. Nach fünf Runden beginnt die
        Wertung wieder bei eins. Falsch oder übersprungen ergibt null Punkte.
        Erlaubte Tipps kosten nichts. Im Wettkampf teilen Punktgleiche den
        Platz. Im Team sammelt ihr gemeinsam mindestens 60 Prozent der möglichen
        Punkte. <a href="#spielen/lokal">Lokale Partie einrichten</a>
      </p>
      <h3>Online spielen</h3>
      <p>
        „Online-Duell erstellen“ öffnet direkt die Lobby für bis zu zwölf
        Personen. Unter „Online spielen“ wählt ihr Bild und Namen selbst. Die
        Spielleitung teilt den Code, den Link oder den QR-Code. Alle drücken
        „Ich bin bereit“. Die Spielleitung startet. Nach jeder Aufgabe geht es
        gemeinsam weiter. Für eine Revanche bleibt ihr im selben Raum.
      </p>
      <h3>Solo und schnelles Duell</h3>
      <p>
        Spiele fünf Aufgaben allein oder zu zweit. Tippe auf ein Feld. Die erste
        Wahl zählt sofort. Die Punkte stehen bei der Aufgabe. Im Raum erscheint
        die Lösung, sobald alle geantwortet haben oder die Zeit abgelaufen ist.
        Bei alten Duell-Links wartet ihr auf beide Antworten. Wer mehr Punkte
        sammelt, gewinnt. Bei Gleichstand teilt ihr den Sieg.
      </p>
      <p>
        Für ein Duell zu unterschiedlichen Zeiten spielt eine Person zuerst
        allein und schickt danach den Vergleichslink. Die zweite Person spielt
        dieselben Aufgaben und sieht am Ende beide Ergebnisse. Zum Üben gibt es{" "}
        <a href="#probieren">drei Probekarten mit Tipps</a>.
      </p>
      <a className="cta" href="#probieren">
        Aufgaben ausprobieren <ArrowRight />
      </a>
    </article>
  );
}
const p = samples();
function Product({ route, embedded }: { route: string; embedded: boolean }) {
  const [, render] = useState(false);
  useEffect(() => {
    Promise.all(
      ["Studio", "StudioTitle"].map((f) => document.fonts.load("16px " + f)),
    ).then(() => render(true));
  }, []);
  return (
    <>
      <header>
        <a className="logo" href="#start">
          <img src={unicorn} alt="" />
          <span>Chess</span>Clue
        </a>
        <a href="#learn">Lernen</a>
        <a href="#spielen">Mehrspieler</a>
        <a href="#kartenspiele">Card Game</a>
        <a href="#arbeitsblaetter">Arbeitsblätter</a>
      </header>
      <main id="start">
        {route === "#arbeitsblaetter" ? (
          <Suspense fallback={<p role="status">Arbeitsblätter …</p>}>
            <Worksheets />
          </Suspense>
        ) : route === "#kartenspiele/basics" ? (
          <Suspense fallback={<p role="status">Kartensets …</p>}>
            <CardSets actions={actions} />
          </Suspense>
        ) : route === "#kartenspiele" ? (
          <Suspense fallback={<p role="status">Card Game …</p>}>
            <CardGame steps={steps} actions={actions} guide={guide} />
          </Suspense>
        ) : route === "#probieren" ? (
          <Try />
        ) : route === "#regeln" ? (
          <Rules />
        ) : route === "#kaufen" ? (
          <Shop
            rules={
              <>
                {" "}
                <a
                  className="cta"
                  href={guide}
                  download="ChessClue-Spielanleitung.pdf"
                >
                  Anleitung herunterladen (PDF)
                </a>
                <h3>Mit gedruckten Karten</h3>
                <div className="steps">
                  {steps.map(([h, s], i) => (
                    <section key={h}>
                      <b>0{i + 1}</b>
                      <h3>{h}</h3>
                      <p>{s}</p>
                    </section>
                  ))}
                </div>
                <h3>Gemeinsam gegen das Punkteziel</h3>
                <p>
                  Legt vorher ein Ziel fest. Versucht zum Beispiel zu viert in
                  fünf Runden 15 von 20 möglichen Punkten zu sammeln. Jede
                  richtige Antwort zählt für euch alle. Erreicht ihr das Ziel
                  bis zum Ende, gewinnt ihr gemeinsam.
                </p>
                <h3>Unterschiedliche Spielstärken</h3>
                <p>
                  Wählt passende Themen und spielt reihum. In fünf vollen Runden
                  kann jede Person fünf Punkte erreichen. Lasst dafür Aktionen
                  mit Punktewirkung weg. Beim Üben gibt jede goldene Glühbirne
                  einmalig einen Übungsstern für die selbst gelöste Karte.
                </p>
                <h3>Aktionskarten im Komplettset</h3>
                <p>
                  Optional zieht jede Person zu Beginn jedes Fünf-Runden-Blocks
                  eine Aktion aus einem separaten Stapel. Sie ersetzt keine
                  Frage. Reicht der Stapel nicht für alle, lasst die Aktionen in
                  diesem Block aus. Legt benutzte Aktionen ab. Unbenutzte
                  verfallen am Spielende.
                </p>
                {actions.map(([h, s]) => (
                  <details key={h}>
                    <summary>{h}</summary>
                    <p>{s}</p>
                  </details>
                ))}
                <h3>Allein üben</h3>
                <p>
                  Verdecke die Rückseite, löse fünf Karten und prüfe dich
                  selbst. Wiederhole später die Aufgaben, bei denen du einen
                  Tipp gebraucht hast.
                </p>
              </>
            }
          />
        ) : (
          <Arena
            key={route}
            welcome={
              <>
                <section className="hero">
                  <div>
                    <small>Mehrspieler</small>
                    <h1>
                      Ein Brett.
                      <br />
                      <em>Viele Ideen.</em>
                    </h1>
                    <p>
                      Wer entdeckt die Gabel? Wer rettet den König? Knackt
                      kleine Schachrätsel am Küchentisch, im Verein oder
                      unterwegs.
                    </p>

                    <p className="info">1–12 Personen · 5 oder 10 Runden</p>
                  </div>
                  <div className="pack" aria-hidden="true">
                    {[true, false].map((side) => (
                      <div key={String(side)}>
                        {face(p.cards[5], p, "de", "basics", side).svg}
                      </div>
                    ))}
                  </div>
                </section>
              </>
            }
          />
        )}
      </main>
      {!embedded && (
        <footer>
          <a href="#regeln">
            <BookOpen size={17} /> Regeln
          </a>
          <a href="#start">ChessClue ↑</a>
          <a href="../#modern">Card Studio</a>
        </footer>
      )}
    </>
  );
}
function Routes({
  embedded,
  mapRequest,
}: {
  embedded: boolean;
  mapRequest: number;
}) {
  const [route, set] = useState(location.hash);
  useEffect(() => {
    function sync() {
      set(location.hash);
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);
  return (embedded && (route === "" || route === "#suite")) ||
    route === "#learn" ||
    route === "#learn/start" ||
    route === "#train" ? (
    <Suspense fallback={<p role="status">ChessClue Academy …</p>}>
      <Academy
        key={route === "#suite" || !route ? "home" : "academy"}
        embedded={embedded}
        train={route === "#train"}
        mapRequest={mapRequest}
      />
    </Suspense>
  ) : (
    <Product route={route} embedded={embedded} />
  );
}
export function Website({
  embedded = false,
  mapRequest = 0,
}: {
  embedded?: boolean;
  mapRequest?: number;
}) {
  return (
    <FeedbackSession>
      <div className={embedded ? "game-app embedded" : "game-app"}>
        <Routes embedded={embedded} mapRequest={mapRequest} />
      </div>
    </FeedbackSession>
  );
}
