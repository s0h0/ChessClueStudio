import { useEffect, useState, useRef } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ZoomIn, X } from "lucide-react";
import { insertKind, insertName } from "./a6";
import { face } from "./layout";
import type { Project } from "./model";
import { deckCards, studyCards } from "./order";
import "./card-admin.css";

export function CardAdmin({
  project,
  lang,
}: {
  project: Project;
  lang: string;
}) {
  const zoom = useRef<HTMLDialogElement>(null);
  const [enlarged, setEnlarged] = useState<string>();
  const [deck, setDeck] = useState("");
  const [goal, setGoal] = useState("");
  const [index, setIndex] = useState(0);
  const collection = deck ? deckCards(project, deck) : studyCards(project);
  const goals = [
    ...new Set(collection.map((c) => c.objective).filter(Boolean)),
  ];
  const cards = goal
    ? collection.filter((c) => c.objective === goal)
    : collection;
  const last = cards.length - 1;
  const card = cards[index];
  const insert = card && insertKind(card, lang);
  const edition = deck || card?.editions[0]?.deck || "";
  const current = project.decks.find((d) => d.id === edition);

  useEffect(() => {
    function turn(e: KeyboardEvent) {
      if (
        zoom.current?.open ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.target instanceof HTMLSelectElement ||
        last < 1
      )
        return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const direction = e.key === "ArrowLeft" ? -1 : 1;
      setIndex((i) => Math.max(0, Math.min(last, i + direction)));
    }
    window.addEventListener("keydown", turn);
    return () => window.removeEventListener("keydown", turn);
  }, [last]);

  return (
    <>
      <div className="review-filters">
        <label>
          Deck
          <select
            aria-label="Deck"
            value={deck}
            onChange={(e) => {
              setDeck(e.target.value);
              setGoal("");
              setIndex(0);
            }}
          >
            <option value="">Alle Decks</option>
            {project.decks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Lernziel
          <select
            aria-label="Lernziel"
            value={goal}
            onChange={(e) => {
              setGoal(e.target.value);
              setIndex(0);
            }}
          >
            <option value="">Alle Lernziele</option>
            {goals.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      {card ? (
        <>
          {insert && (
            <a href={`./ChessClue-${insertName(insert)}-A6.pdf`}>
              {insertName(insert)} A6 · PDF
            </a>
          )}
          <div className="review-pair">
            {["Vorderseite", "Rückseite"].map((side, i) => {
              const { svg, overflow } = face(
                card,
                project,
                lang,
                edition,
                i === 1,
              );
              return (
                <figure key={side}>
                  <figcaption>
                    {side} <ZoomIn aria-hidden="true" size={14} />
                  </figcaption>
                  <button
                    type="button"
                    className="proof-card"
                    aria-label={side + " vergrößern"}
                    aria-description={svg.props["aria-description"]}
                    onClick={() => {
                      setEnlarged(side);
                      zoom.current?.showModal();
                    }}
                  >
                    {svg}
                  </button>
                  {overflow && (
                    <span className="warn">
                      Inhalt ragt über den Kartenrand
                    </span>
                  )}
                </figure>
              );
            })}
          </div>
          <dialog
            ref={zoom}
            className="review-zoom"
            aria-label={enlarged}
            onClose={() => setEnlarged(undefined)}
          >
            <button
              type="button"
              aria-label="Vergrößerung schließen"
              onClick={() => zoom.current?.close()}
            >
              <X size={18} /> Schließen
            </button>
            {enlarged && (
              <div className="proof-card">
                {
                  face(card, project, lang, edition, enlarged === "Rückseite")
                    .svg
                }
              </div>
            )}
          </dialog>
          <div className="review-pager">
            <button disabled={!index} onClick={() => setIndex(index - 1)}>
              <ChevronLeft size={18} />
              Zurück
            </button>
            <div aria-live="polite" aria-atomic="true">
              <b>
                {index + 1} von {cards.length}
              </b>
              <small>
                {current?.name} · {card.objective}
              </small>
            </div>
            <button
              disabled={index === last}
              onClick={() => setIndex(index + 1)}
            >
              Weiter
              <ChevronRight size={18} />
            </button>
          </div>
        </>
      ) : (
        <p role="status">Keine Karten in dieser Auswahl.</p>
      )}
    </>
  );
}

export function StudioLink() {
  return (
    <a href="#studio">
      <ArrowLeft size={17} />
      Studio
    </a>
  );
}
