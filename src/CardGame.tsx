import { DeckProduct } from "./DeckProduct";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Chess } from "chess.js";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  Users,
  Play,
  Grid3X3,
  Move,
  ShieldCheck,
  Swords,
  Target,
  Flag,
  Crown,
  Lightbulb,
  Brain,
  Download,
  Check,
} from "lucide-react";
import { Practice } from "./Practice";
import { PlayBoard } from "./PlayBoard";
import { scene } from "./model";
import { colors, germanMoves, puzzles } from "./learning/decks";
import items from "./shop.json";
import { shopImages } from "./shopImages";

const decks = [1, 2].map((id) => items.find((item) => item.id === id)!);
const goals = [
  [
    Grid3X3,
    "Brett und Figuren",
    "Feldfarben und Koordinaten bestimmen, Figuren erkennen und richtig aufstellen.",
  ],
  [
    Move,
    "Ziehen und schlagen",
    "Zugwege prüfen, Hindernisse beachten und den Wert eines Tauschs einschätzen.",
  ],
  [
    ShieldCheck,
    "König schützen",
    "Schach abwehren, Matt und Patt unterscheiden, Rochade, Umwandlung und en passant anwenden.",
  ],
  [
    Swords,
    "Angriff und Deckung",
    "Drohungen erkennen, Angreifer und Verteidiger zählen und sicher schlagen.",
  ],
  [
    Target,
    "Taktik",
    "Matt in einem Zug, Gabel, Fesselung, Spieß, Abzugs- und Doppelschach finden und kombinieren.",
  ],
  [
    Flag,
    "Eröffnung",
    "Das Zentrum kontrollieren, Figuren entwickeln und den König in Sicherheit bringen.",
  ],
  [
    Crown,
    "Endspiel",
    "Mit wenigen Figuren mattsetzen, Opposition nutzen und Bauern zur Umwandlung führen.",
  ],
  [
    Brain,
    "Strategie",
    "Stellungen bewerten, Figuren koordinieren und einen Plan auf neue Situationen übertragen.",
  ],
  [
    Lightbulb,
    "Wissen und Spaß",
    "Schachbegriffe auf Deutsch und Englisch zuordnen, berühmte Partien und ihre Geschichte kennenlernen.",
  ],
] as const;
const focusAreas = [
  [
    "Felder mit Buchstabe und Zahl benennen",
    "Figuren an ihrer Form erkennen",
    "Springerzüge im L prüfen",
  ],
  [
    "Schachgebote finden",
    "Fluchtfelder des Königs prüfen",
    "Schlagen und Dazwischenziehen ausschließen",
  ],
];
function jump(ref: RefObject<HTMLElement | null>) {
  ref.current?.focus({ preventScroll: true });
  ref.current?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

function MateExample() {
  const row = puzzles.find((p) => p.id === "004iZ")!;
  const game = new Chess(row.fen);
  game.move(row.setup);
  const board = scene(game.fen());
  board.kind = "playable";
  board.orientation = game.turn() === "w" ? "white" : "black";
  const [from, pick] = useState("");
  const [message, tell] = useState("");
  const [answer, solve] = useState("");
  const retry = useRef<HTMLButtonElement>(null);
  const diagram = useRef<SVGSVGElement>(null);
  const wasSolved = useRef(false);
  useEffect(() => {
    if (answer) retry.current?.focus({ preventScroll: true });
    else if (wasSolved.current)
      diagram.current?.querySelector<SVGElement>('[tabindex="0"]')?.focus();
    wasSolved.current = Boolean(answer);
  }, [answer]);
  function choose(square: string) {
    if (answer) return;
    if (
      game.get(square as Parameters<typeof game.get>[0])?.color === game.turn()
    ) {
      pick(square);
      tell("Wähle jetzt das Zielfeld.");
      return;
    }
    const move = game
      .moves({ verbose: true })
      .find((m) => m.from === from && m.to === square);
    if (!move) {
      tell(
        from
          ? "Dieser Zug ist nicht erlaubt. Wähle ein anderes Feld."
          : "Wähle zuerst eine eigene Figur.",
      );
      return;
    }
    if (!move.san.endsWith("#")) {
      tell(
        "Noch kein Matt. Prüfe, ob der König ausweichen kann oder eine Figur hilft.",
      );
      pick("");
      return;
    }
    solve(germanMoves(move.san));
    tell(
      "Richtig! Der Läufer auf d4 schützt die Dame auf g7. Sie deckt alle Fluchtfelder ab.",
    );
  }
  if (from)
    board.marks.push({ from, shape: "square", role: "focus", stage: 0 });
  if (answer) {
    const move = game.move(row.solution[0]);
    board.marks = [
      {
        from: move.from,
        to: move.to,
        shape: move.piece === "n" ? "bent" : "arrow",
        role: "solution",
        stage: 4,
      },
    ];
  }
  return (
    <div className="cg-mate">
      <svg
        ref={diagram}
        className="demo"
        viewBox="-.72 -.03 8.78 8.78"
        aria-label="Mattaufgabe"
      >
        <PlayBoard
          board={board}
          stage={answer ? 4 : 0}
          palette={colors}
          select={answer ? undefined : choose}
        />
      </svg>
      <div>
        <small>Advanced · Lichess {row.id} · CC0</small>
        <h3>
          {board.orientation === "white" ? "Weiß" : "Schwarz"} am Zug. Matt in{" "}
          1?
        </h3>
        <p>
          Wähle erst die Figur, dann das Zielfeld. Mit den Pfeiltasten und Enter
          kannst du auch ohne Maus spielen.
        </p>
        <p role="status">
          {answer || from} {message}
        </p>
        {answer ? (
          <button
            ref={retry}
            onClick={() => {
              solve("");
              pick("");
              tell("");
            }}
          >
            Erneut versuchen
          </button>
        ) : (
          <button
            onClick={() => {
              solve(germanMoves(game.move(row.solution[0]).san));
              tell(
                "Der Läufer auf d4 schützt die Dame auf g7. Sie deckt alle Fluchtfelder ab.",
              );
            }}
          >
            Lösung zeigen
          </button>
        )}
      </div>
    </div>
  );
}

type GuideProps = { steps: string[][]; actions: string[][]; guide: string };
function Rules({ steps, actions, guide }: GuideProps) {
  const [step, select] = useState(0);
  return (
    <>
      <small>Spielanleitung</small>
      <h2>So spielt ihr eine Runde</h2>
      <div className="cg-rules">
        <div className="cg-buttons">
          {steps.map(([title], i) => (
            <button
              key={title}
              aria-pressed={i === step}
              onClick={() => select(i)}
            >
              {i + 1}. {title}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <p key={step}>{steps[step][1]}</p>
        </div>
        <button onClick={() => select((step + 1) % steps.length)}>
          {step === steps.length - 1 ? "Zurück zum Start" : "Weiter"}{" "}
          <ArrowRight size={17} />
        </button>
      </div>
      <details>
        <summary>
          Allein, im Team oder mit unterschiedlicher Spielstärke
        </summary>
        <p>
          <b>Solo</b> · Löse fünf Karten, prüfe die Rückseiten und wiederhole
          später die schwierigen Fragen.
        </p>
        <p>
          <b>Gemeinsam</b> · Legt vorab ein Punkteziel fest. Zu viert könnt ihr
          zum Beispiel versuchen, in fünf Runden zusammen 15 von 20 Punkten zu
          erreichen.
        </p>
        <p>
          <b>Ausgeglichen</b> · Spielt jedes neue Deck der Reihe nach. Jede
          richtige Antwort gibt einen Punkt. In fünf vollen Runden kann jede
          Person fünf Punkte erreichen. Lasst Aktionen mit Punktewirkung weg.
        </p>
      </details>
      <details>
        <summary>Optionale Aktionskarten</summary>
        <p>
          Nur das Komplettset enthält Aktionskarten. Zu Beginn jedes
          Fünf-Runden-Blocks zieht jede Person eine Aktion vom separaten Stapel.
          Reicht er nicht für alle, spielt diesen Block ohne Aktionen. Aktionen
          ersetzen keine Frage. Legt benutzte Karten ab. Übrige verfallen am
          Spielende.
        </p>
        {actions.map(([name, body]) => (
          <p key={name}>
            <b>{name}</b> · {body}
          </p>
        ))}
      </details>
      <a
        className="cg-link"
        href={guide}
        download="ChessClue-Spielanleitung.pdf"
      >
        <Download size={18} /> Anleitung als PDF
      </a>
    </>
  );
}

export default function CardGame(props: GuideProps) {
  const [slide, show] = useState(0);
  const [example, tryDeck] = useState(0);
  const practice = useRef<HTMLElement>(null),
    rules = useRef<HTMLElement>(null),
    map = useRef<HTMLElement>(null);

  const product = decks[slide - 1];
  const image = product && shopImages[product.id];
  const slides = decks.length + 1;
  return (
    <div className="card-game">
      <div className="cg-hero">
        <div>
          <small>
            <Layers size={18} /> Kartenspiele
          </small>
          <h1>
            ChessClue
            <br />
            <span>Card Game</span>
          </h1>
          <p>
            Für jedes Lernziel ein eigenes Deck. Entdeckt alle zehn einzeln oder
            als Komplettpaket mit Aktionskarten.
          </p>
          <div className="cg-facts">
            <Users size={18} /> 2–6 Personen <Layers size={18} /> 5 oder 10
            Runden
          </div>
          <div className="cg-buttons">
            <button className="cta" onClick={() => jump(practice)}>
              <Play size={16} fill="currentColor" /> Ausprobieren
            </button>
            <button onClick={() => jump(rules)}>
              <BookOpen size={18} /> Spielregeln
            </button>
          </div>
        </div>
        <div className="cg-gallery">
          {image ? (
            <img key={image.src} src={image.src} alt={image.alt} />
          ) : (
            <DeckProduct />
          )}
          <div>
            <span aria-live="polite">
              {!product || product.id === 1 ? (
                <a className="sets-link" href="#kartenspiele/basics">
                  {product?.name ?? "Komplettpaket"} <ArrowRight size={17} />
                </a>
              ) : (
                product.name
              )}{" "}
              · Entwurf
            </span>
            <button
              aria-label="Vorheriges Produktbild"
              onClick={() => show((slide + slides - 1) % slides)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Nächstes Produktbild"
              onClick={() => show((slide + 1) % slides)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
      <div className="cg-nav">
        <a className="cg-link" href="#kartenspiele/basics">
          Einzeldecks und Komplettpaket <ArrowRight />
        </a>
        <button onClick={() => jump(map)}>
          Alle Lernziele <ArrowDown />
        </button>
      </div>
      <section>
        <small>Weitere Shop-Entwürfe</small>
        <h2>Welches Deck passt zu dir?</h2>
        <p>
          Jede Person wählt ihr eigenes Thema. Jede richtige Antwort bringt
          einen Punkt. Die goldenen Glühbirnen zeigen die Übungssterne. So
          können Einsteiger und Geübte gemeinsam spielen, auch ohne Brett.
        </p>
        <div className="cg-decks">
          {decks.map((item, i) => (
            <div key={item.id}>
              <img
                src={shopImages[item.id].small}
                alt={shopImages[item.id].alt}
                loading="lazy"
              />
              <div>
                <small>{i ? "Taktik" : "Einstieg"} · Entwurf</small>
                <h3>{item.name}</h3>
                {item.id === 1 && (
                  <a className="sets-link" href="#kartenspiele/basics">
                    Zehn Einzeldecks und Komplettpaket <ArrowRight size={17} />
                  </a>
                )}
                <p>{item.description}</p>
                <b>Das übst du</b>
                {focusAreas[i].map((goal) => (
                  <div className="cg-check" key={goal}>
                    <Check size={17} />
                    {goal}
                  </div>
                ))}
                <button
                  className="cta"
                  aria-label={"Beispiel spielen · " + item.name}
                  onClick={() => {
                    tryDeck(i);
                    jump(practice);
                  }}
                >
                  Beispiel spielen <ArrowRight size={18} />
                </button>
                <strong>
                  {(item.price / 100).toLocaleString("de-DE", {
                    style: "currency",
                    currency: "EUR",
                  })}
                </strong>
              </div>
            </div>
          ))}
        </div>
        <p className="cg-note">
          Produktvisualisierungen mit Preisvorschlägen. Bestellungen sind
          derzeit nicht möglich. <a href="#kaufen">Zum Demo-Shop →</a>
        </p>
      </section>
      <section ref={practice} tabIndex={-1}>
        <small>Probekarten</small>
        <h2>Jetzt bist du am Zug</h2>
        <p>
          Entscheide dich, bevor du die Lösung ansiehst. Die Rückseite erklärt
          den Zug. Lege knifflige Karten für eine zweite Runde beiseite.
        </p>
        <div className="cg-buttons">
          {["Basics · Karten wenden", "Advanced · Matt finden"].map(
            (label, i) => (
              <button
                key={label}
                aria-pressed={i === example}
                onClick={() => tryDeck(i)}
              >
                {label}
              </button>
            ),
          )}
        </div>
        {example ? <MateExample /> : <Practice />}
      </section>
      <section ref={rules} tabIndex={-1}>
        <Rules {...props} />
      </section>
      <section ref={map} tabIndex={-1}>
        <small>ChessClue · Lernplan</small>
        <h2>Alle Lernziele im Überblick</h2>
        <p>
          Diese Übersicht zeigt den gesamten Lernplan mit seinen Unterthemen.
          Die Decks behandeln Brett und Figuren getrennt. Auch Taktik und Matt
          haben jeweils ein eigenes Deck. Wissen und Spaß sind in allen zehn
          Decks enthalten.
        </p>
        <div className="cg-map">
          {goals.map(([Icon, title, body], i) => (
            <div key={title}>
              <Icon size={28} />
              <small>{i === 8 ? "Extra" : "M0" + (i + 1)}</small>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
        <a className="cg-link" href="#learn">
          Zum Lernpfad <ArrowRight size={18} />
        </a>
      </section>
    </div>
  );
}
