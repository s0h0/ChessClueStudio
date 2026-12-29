import { questionLabel } from "./language";
import { CardFeedback } from "./feedback";
import { studyCards } from "./order";
import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Piece } from "./piece";
import {
  originalLook,
  pieceStyles,
  type Appearance,
  themes,
  type Project,
} from "./model";
import { face } from "./layout";

export function Design({
  project,
  lang,
  apply,
}: {
  project: Project;
  lang: string;
  apply: (look: Appearance) => void;
}) {
  const [draft, setDraft] = useState<Appearance | null>(null);
  const saved = project.layout.boardStyle ?? originalLook;
  const look = draft ?? saved;
  const layout = { ...project.layout, boardStyle: look };
  const { width: w, height: h, safe, bleed } = layout;
  const pending =
    look.pieces !== saved.pieces ||
    look.light !== saved.light ||
    look.dark !== saved.dark;
  const contrast = brightness(look.light) - brightness(look.dark);
  const jump = (id: string) => {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  };

  const [index, show] = useState(0),
    [back, flip] = useState(false);
  const [solo, focus] = useState(location.hash === "#modern");
  useEffect(() => {
    function sync() {
      focus(location.hash === "#modern");
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const de = lang === "de",
    cards = studyCards(project);
  if (!cards.length) return <p>Open a project or load samples in Workspace.</p>;
  const card = cards[index] || cards[0];
  const deck = card.editions[0]?.deck || "";
  const move = (step: number) =>
    show((cards.indexOf(card) + step + cards.length) % cards.length);
  const names = de ? ["Modern", "Schachclub", "Fantasie"] : themes;
  return (
    <section className="design" id="card-view" tabIndex={-1}>
      <a
        className="product-link"
        href="./spiel/"
        target="_blank"
        rel="noopener"
      >
        {de
          ? "Kartenspiel ausprobieren · Regeln ↗"
          : "Try the cards · Rules (DE) ↗"}
      </a>
      <div className="chooser">
        <div className="picker">
          <button aria-label="Previous card" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <select
            aria-label="Preview card"
            value={card.id}
            onChange={(e) => show(e.target.selectedIndex)}
          >
            {cards.map((c, i) => (
              <option value={c.id} key={c.id}>
                {i + 1} ·{" "}
                {c.kind === "rules"
                  ? c.objective
                  : questionLabel(c.question[lang] || c.id)}
              </option>
            ))}
          </select>
          <button aria-label="Next card" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
        <button className="compare" onClick={() => jump("board-design")}>
          {de ? "Figuren & Brett" : "Pieces & board"}
        </button>
        <button
          className="compare"
          onClick={() => {
            location.hash = solo ? "design" : "modern";
          }}
        >
          {solo ? (de ? "Stile vergleichen" : "Compare styles") : "Modern"}
        </button>
        {!solo && (
          <div className="switch">
            {(de ? ["Vorderseite", "Rückseite"] : ["Front", "Back"]).map(
              (s, i) => (
                <button
                  key={i}
                  aria-pressed={back === !!i}
                  onClick={() => flip(!!i)}
                >
                  {s}
                </button>
              ),
            )}
          </div>
        )}
      </div>
      {solo ? (
        <div className="modern-pair">
          {[false, true].map((reverse) => {
            const { svg, overflow } = face(
              card,
              { ...project, layout: { ...layout, theme: "Modern" } },
              lang,
              deck,
              reverse,
            );
            return (
              <figure key={String(reverse)}>
                <figcaption>
                  {reverse
                    ? de
                      ? "Rückseite"
                      : "Back"
                    : de
                      ? "Vorderseite"
                      : "Front"}
                </figcaption>
                <div className="proof-card">{svg}</div>
                {overflow && <p className="warn">Overflow</p>}
              </figure>
            );
          })}
        </div>
      ) : (
        <div className="variants">
          {themes.map((theme, i) => {
            const view = face(
              card,
              { ...project, layout: { ...layout, theme } },
              lang,
              deck,
              back,
            );
            return (
              <figure key={theme}>
                <figcaption>{names[i]}</figcaption>
                <button
                  className="turn"
                  aria-label={
                    (de ? "Karte wenden" : "Flip card") + " · " + names[i]
                  }
                  onClick={() => flip(!back)}
                >
                  {view.svg}
                </button>
                {view.overflow && <p className="warn">Overflow</p>}
              </figure>
            );
          })}
        </div>
      )}
      <CardFeedback id={card.id} lang={lang} />
      {!solo && (
        <p>
          {de
            ? "Tippe auf eine Karte, um alle drei Varianten zu wenden. Das Drucklayout wählst du im Print Studio."
            : "Tap a card to flip all three designs. Set the print theme in Print Studio."}
        </p>
      )}
      <p>
        <b>
          {de ? "Endformat" : "Trim"} {w} × {h} mm
        </b>{" "}
        · {de ? "Mit Beschnitt" : "With bleed"} {+(w + 2 * bleed).toFixed(2)} ×{" "}
        {+(h + 2 * bleed).toFixed(2)} mm ·{" "}
        {de ? "Sicherer Bereich" : "Safe area"} {+(w - 2 * safe).toFixed(2)} ×{" "}
        {+(h - 2 * safe).toFixed(2)} mm
      </p>
      <section id="board-design" tabIndex={-1}>
        <h2>{de ? "Figuren & Brett" : "Pieces & board"}</h2>
        <div className="sets">
          {pieceStyles.map((pieces, i) => (
            <button
              key={pieces}
              data-set={pieces}
              aria-pressed={look.pieces === pieces}
              onClick={() => setDraft({ ...look, pieces })}
            >
              {
                (de
                  ? [
                      "Klassisch",
                      "Silhouette",
                      "Facette",
                      "Brettfreunde",
                      "Zauberhof",
                    ]
                  : [
                      "Classic",
                      "Silhouette",
                      "Facet",
                      "Board buddies",
                      "Magic court",
                    ])[i]
              }
              <svg
                viewBox="0 0 6 2"
                role="img"
                aria-label={
                  de
                    ? "Weiß und Schwarz · König, Dame, Turm, Läufer, Springer, Bauer"
                    : "White and black · king, queen, rook, bishop, knight, pawn"
                }
              >
                {Array.from("KQRBNPkqrbnp", (piece, j) => (
                  <g
                    key={piece}
                    transform={`translate(${j % 6} ${Math.floor(j / 6)})`}
                  >
                    <rect
                      width="1"
                      height="1"
                      fill={
                        ((j % 6) + Math.floor(j / 6)) % 2
                          ? look.dark
                          : look.light
                      }
                    />
                    <Piece piece={piece} variant={pieces} />
                  </g>
                ))}
              </svg>
            </button>
          ))}
        </div>
        <h3>{de ? "Brettfarben" : "Board colours"}</h3>
        <div className="actions">
          {palettes.map(([name, en, light, dark]) => (
            <button
              key={en}
              aria-pressed={light === look.light && dark === look.dark}
              onClick={() => setDraft({ ...look, light, dark })}
            >
              <span
                className="swatch-pair"
                style={{
                  background: `linear-gradient(90deg,${light} 50%,${dark} 50%)`,
                }}
              />
              {de ? name : en}
            </button>
          ))}
        </div>
        <div className="actions custom">
          {(["light", "dark"] as const).map((field, i) => (
            <label key={field}>
              {
                (de
                  ? ["Helle Felder", "Dunkle Felder"]
                  : ["Light squares", "Dark squares"])[i]
              }{" "}
              <input
                type="color"
                value={look[field]}
                onChange={(e) => setDraft({ ...look, [field]: e.target.value })}
              />
              <code>{look[field]}</code>
            </label>
          ))}
        </div>
        {contrast < 45 && (
          <p role="alert">
            {de
              ? "Bitte die hellen Felder deutlich heller als die dunklen wählen."
              : "Choose a lighter colour for light squares to improve contrast."}
          </p>
        )}
        <p role="status">
          {pending
            ? de
              ? "Vorschau · Übernehmen setzt die Layoutfreigabe für Karten mit Diagramm zurück."
              : "Preview · Applying resets layout approval for cards with diagrams."
            : de
              ? "Aktiv im Projekt · Editor, Vorschau und PDF"
              : "Active in project · editor, preview and PDF"}
        </p>
        <div className="actions">
          <button
            className="primary"
            disabled={!pending || contrast <= 0}
            onClick={() => {
              apply(look);
              setDraft(null);
            }}
          >
            {de ? "Ins Projekt übernehmen" : "Apply to project"}
          </button>
          <button disabled={!pending} onClick={() => setDraft(null)}>
            {de ? "Verwerfen" : "Discard"}
          </button>
          <button onClick={() => jump("card-view")}>
            {de ? "Zur Karte" : "View card"}
          </button>
        </div>
      </section>
    </section>
  );
}

const palettes = [
  ["Salbei", "Sage", originalLook.light, originalLook.dark],
  ["Walnuss", "Walnut", "#fff0d4", "#b5815b"],
  ["Fjord", "Fjord", "#edf5fd", "#7494b5"],
  ["Lavendel", "Lavender", "#f6f1ff", "#a697cd"],
  ["Schiefer", "Slate", "#fafafa", "#686d78"],
];
function brightness(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b;
}
