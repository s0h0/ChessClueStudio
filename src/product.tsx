import { Arena } from "./arena";
import unicorn from "./assets/unicorn.png";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, Lightbulb, BookOpen, RotateCcw } from "lucide-react";
import { Diagram } from "./board";
import { empty, scene } from "./model";
import { samples } from "./samples";
import { face } from "./layout";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "./product.css";

const puzzles = [
  {
    name: "Blickwechsel",
    q: "Finde c6 aus Sicht von Schwarz.",
    hint: "Die a-Linie ist jetzt rechts. Gehe von dort zwei Linien nach links.",
    ex: "Die c-Linie trifft die sechste Reihe. Auch beim Drehen behält jedes Feld seinen Namen.",
    fen: "8/8/8/8/8/8/8/8 b - - 0 1",
    targets: ["c6"],
  },
  {
    name: "Springerjagd",
    q: "Welche zwei Figuren greift der Springer an?",
    hint: "Zähle zwei Felder gerade und eines zur Seite.",
    ex: "Von e4 erreicht der Springer den Turm auf c5 und den Läufer auf f6. Der Bauer auf g4 steht sicher.",
    fen: "8/8/5b2/2r5/4N1p1/8/8/8 w - - 0 1",
    targets: ["c5", "f6"],
  },
  {
    name: "Rettungszug",
    q: "Wo kann der Läufer das Turmschach abwehren?",
    hint: "Der Bauer auf d5 versperrt eine Diagonale. Suche ein freies Feld auf der e-Linie.",
    ex: "Le2 blockiert die e-Linie zwischen Turm und König.",
    fen: "k3r3/8/8/3p4/2B5/8/8/4K3 w - - 0 1",
    targets: ["e2"],
  },
];
const palette = empty().layout.palette;
function Try() {
  const [index, next] = useState(0),
    [picked, set] = useState<string[]>([]),
    [hint, show] = useState(false),
    [result, check] = useState("");
  const t = puzzles[index],
    board = scene(t.fen),
    done = result === "ok" || result === "show";
  if (!index) board.orientation = "black";
  const choose = (s: string) => {
    if (!done) {
      check("");
      set(
        picked.includes(s)
          ? picked.filter((v) => v !== s)
          : [...picked, s].slice(-t.targets.length),
      );
    }
  };
  board.marks = (done ? t.targets : picked).map((from) => ({
    from,
    role: done ? "solution" : "focus",
    shape: "square",
    stage: 0,
  }));
  if (done && index === 2)
    board.marks.push({
      from: "c4",
      to: "e2",
      shape: "arrow",
      role: "solution",
      stage: 4,
    });
  if (done && index === 1)
    for (const to of t.targets)
      board.marks.push({
        from: "e4",
        to,
        shape: "bent",
        role: "solution",
        stage: 4,
      });
  return (
    <section id="probieren" className="try">
      <div>
        <small>
          Probekarte {index + 1} / 3 · {t.name}
        </small>
        <h2>{t.q}</h2>
        <p>
          {index === 1
            ? "Wähle zwei besetzte Felder."
            : "Wähle ein Feld auf dem Brett."}{" "}
          {index < 2 ? "Vereinfachtes Übungsbild." : "Weiß am Zug."}
        </p>
        <div className="controls">
          {!done && (
            <>
              <button
                className="cta"
                disabled={picked.length !== t.targets.length}
                onClick={() =>
                  check(
                    t.targets.every((s) => picked.includes(s)) ? "ok" : "retry",
                  )
                }
              >
                Prüfen {picked.join(", ")}
              </button>
              <button aria-pressed={hint} onClick={() => show(!hint)}>
                <Lightbulb size={18} /> Tipp
              </button>
              <button onClick={() => check("show")}>Auflösen</button>
            </>
          )}
          {done && (
            <button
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
              <b>{result === "ok" ? "Richtig!" : "Lösung"}</b> {t.ex}
            </p>
          )}
        </div>
      </div>
      <svg
        className="demo"
        viewBox="-.72 -.03 8.78 8.78"
        aria-label="Übungsbrett"
      >
        <Diagram
          board={board}
          palette={palette}
          select={choose}
          externalCoordinates
        />
      </svg>
    </section>
  );
}
const steps = [
  [
    "Vorbereiten",
    "Wählt für jede Person ein passendes Deck. Spielt das Grunddeck zuerst ab Karte 001 in aufsteigender Reihenfolge. Mischt es erst zur Wiederholung. Andere Decks mischt ihr getrennt. Legt die Karten mit dem Fragezeichen nach oben. Vereinbart fünf oder zehn Runden und ob zusätzliche Tipps erlaubt sind.",
  ],
  [
    "Rätseln",
    "Reihum liest jemand der aktiven Person die oberste Frage vor. Die Rückseite bleibt verdeckt. Nennt eure Antwort oder passt. Bei einer Herausforderung wartet ihr auch die zweite Antwort ab.",
  ],
  [
    "Auflösen",
    "Dreht die Karte zum Häkchen um und lest die Erklärung. Wer richtig liegt, behält die Karte. Jede Glühbirne zählt einen Punkt. Fehler oder Passen bringen null Punkte. Legt diese Karten zum Üben beiseite.",
  ],
  [
    "Auswerten",
    "Nach gleich vielen regulären Zügen gewinnt die höchste Summe. Bei Gleichstand teilt ihr den Sieg. Reicht ein Deck nicht mehr für alle, zählt nur bis zur letzten vollständigen Runde.",
  ],
];
const actions = [
  [
    "Doppelte Punkte",
    "Verdopple die nächste richtige Antwort auf eine eigene Frage einmal. Das gilt auch für eine Zusatzfrage, aber nie für eine Herausforderung. Aus drei Punkten werden sechs. Zwei Verdopplungen lassen sich nicht kombinieren.",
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
      <h2>So spielt ihr ChessClue</h2>
      <h3>Online spielen</h3>
      <p>
        Wählt eure Bilder und Spielnamen. Eine Person erstellt einen Raum und
        teilt den Code, den Link oder den QR-Code. Alle drücken „Ich bin
        bereit“. Die Spielleitung startet. Nach jeder Aufgabe geht es gemeinsam
        weiter. Für eine Revanche bleibt ihr im selben Raum.
      </p>
      <h3>Solo und schnelles Duell</h3>
      <p>
        Spiele fünf Aufgaben allein oder zu zweit. Tippe auf ein Feld und
        bestätige deine Wahl. Jede richtige Antwort bringt so viele Punkte wie
        die Rundennummer. Im Live-Duell sehen beide dieselben Aufgaben. Die
        Lösung erscheint nach beiden Antworten. Wer mehr Punkte sammelt,
        gewinnt. Bei Gleichstand teilt ihr den Sieg.
      </p>
      <p>
        Für ein Duell zu unterschiedlichen Zeiten spielt eine Person zuerst
        allein und schickt danach den Vergleichslink. Die zweite Person spielt
        dieselben Aufgaben und sieht am Ende beide Ergebnisse. Zum Üben gibt es{" "}
        <a href="#probieren">drei Probekarten mit Tipps</a>.
      </p>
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
        Legt vorher ein Ziel fest. Versucht zum Beispiel zu viert in fünf Runden
        40 Punkte zu sammeln. Jede richtige Antwort zählt für euch alle.
        Erreicht ihr das Ziel bis zum Ende, gewinnt ihr gemeinsam.
      </p>
      <h3>Unterschiedliche Spielstärken</h3>
      <p>
        In der ausgeglichenen Variante sortiert ihr jedes Deck in fünf
        Punktestapel. Jede Person löst in fünf Runden je eine Karte mit einem
        bis fünf Punkten. Alle können 15 Punkte erreichen. Lasst Aktionen mit
        Punktewirkung weg.
      </p>
      <h3>Aktionskarten dazumischen</h3>
      <p>
        Optional zieht jede Person zu Beginn jedes Fünf-Runden-Blocks eine
        Aktion aus einem separaten Stapel. Sie ersetzt keine Frage. Reicht der
        Stapel nicht für alle, lasst die Aktionen in diesem Block aus. Legt
        benutzte Aktionen ab. Unbenutzte verfallen am Spielende.
      </p>
      {actions.map(([h, s]) => (
        <details key={h}>
          <summary>{h}</summary>
          <p>{s}</p>
        </details>
      ))}
      <h3>Allein üben</h3>
      <p>
        Verdecke die Rückseite, löse fünf Karten und prüfe dich selbst.
        Wiederhole später die Aufgaben, bei denen du einen Tipp gebraucht hast.
      </p>
      <a className="cta" href="#probieren">
        Aufgaben ausprobieren <ArrowRight />
      </a>
    </article>
  );
}
const p = samples();
function Product() {
  const [, render] = useState(false);
  useEffect(() => {
    Promise.all(
      ["Studio", "StudioTitle"].map((f) => document.fonts.load("16px " + f)),
    ).then(() => render(true));
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <>
      <header>
        <a className="logo" href="#start">
          <img src={unicorn} alt="" />
          <span>Chess</span>Clue
        </a>
        <a href="#spielen">Spielen</a>
        <a href="#regeln">
          <BookOpen size={17} /> Regeln
        </a>
      </header>
      <main id="start">
        <section className="hero">
          <div>
            <small>Das Schachkartenspiel</small>
            <h1>
              Ein Brett.
              <br />
              <em>Viele Ideen.</em>
            </h1>
            <p>
              Wer entdeckt die Gabel? Wer rettet den König? Knackt kleine
              Schachrätsel am Küchentisch, im Verein oder unterwegs.
            </p>
            <a className="cta" href="#spielen">
              Jetzt spielen <ArrowRight />
            </a>
            <p className="info">2–6 Personen · ab 5 Runden · auch solo</p>
          </div>
          <div className="pack" aria-hidden="true">
            {[true, false].map((side) => (
              <div key={String(side)}>
                {face(p.cards[5], p, "de", "basics", side).svg}
              </div>
            ))}
          </div>
        </section>
        <Arena />
        <Try />
        <section id="kaufen">
          <small>Die gedruckte Ausgabe</small>
          <h2>Schach für den Spieltisch</h2>
          <p>
            Frage vorn, Erklärung hinten. Spielt mit verschiedenen
            Schwierigkeitsstufen und sammelt gemeinsam oder gegeneinander
            Punkte. Ein zusätzliches Schachbrett braucht ihr dafür nicht.
          </p>
          <strong>Noch nicht erhältlich</strong>
          <p>
            Die Karten im Format 63 × 88 mm werden zurzeit getestet. Preis und
            Verkaufsstart stehen noch nicht fest.
          </p>
        </section>
        <Rules />
      </main>
      <footer>
        <a href="#start">ChessClue ↑</a>
        <a href="../#modern">Card Studio</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("game")!).render(<Product />);
