import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { themes, type Project } from "./model";
import { face } from "./layout";

export function Design({ project, lang }: { project: Project; lang: string }) {
  const [index, show] = useState(0),
    [back, flip] = useState(false);
  const de = lang === "de",
    cards = project.cards;
  if (!cards.length) return <p>Open a project or load samples in Workspace.</p>;
  const card = cards[index] || cards[0];
  const deck = card.editions[0]?.deck || "";
  const move = (step: number) =>
    show((cards.indexOf(card) + step + cards.length) % cards.length);
  const names = de ? ["Modern", "Schachclub", "Fantasie"] : themes;
  return (
    <section className="design">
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
                {i + 1} · {c.question[lang] || c.id}
              </option>
            ))}
          </select>
          <button aria-label="Next card" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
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
      </div>
      <div className="variants">
        {themes.map((theme, i) => {
          const view = face(
            card,
            { ...project, layout: { ...project.layout, theme } },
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
      <p>
        {de
          ? "Tippe auf eine Karte, um alle drei Varianten zu wenden. Das Drucklayout wählst du im Print Studio."
          : "Tap a card to flip all three designs. Set the print theme in Print Studio."}
      </p>
    </section>
  );
}
