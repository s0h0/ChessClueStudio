import { ArrowLeft, Layers } from "lucide-react";
import sets from "./cardSets.json";
import { DeckProduct } from "./DeckProduct";

export default function CardSets({ actions }: { actions: string[][] }) {
  return (
    <div className="card-sets">
      <a href="#kartenspiele" className="cg-link">
        <ArrowLeft size={18} /> Card Game
      </a>
      <small>ChessClue Card Game · Produktentwürfe</small>
      <h1>Ein Deck pro Lernziel</h1>
      <p>
        Wähle ein einzelnes Deck für dein Thema oder alle zehn Decks zusammen
        mit den Aktionskarten. Die Serie ist in Planung und noch nicht
        bestellbar.
      </p>
      <p>
        <a href="./Mini-Decks.pdf">Konzept der Mini-Decks (PDF)</a> ·{" "}
        <a href="./ChessClue-Regelkarte-A6.pdf">Regelkarte A6 (PDF)</a> ·{" "}
        <a href="./Deck-01.pdf">Deck 01 als Druckmuster (PDF)</a> ·{" "}
        <a href="./Deck-02.pdf">Deck 02 als Druckmuster (PDF)</a> ·{" "}
        <a href="./Deck-03.pdf">Deck 03 als Druckmuster (PDF)</a> ·{" "}
        <a href="./Regel-und-Fantasiekarten.pdf">
          Alle Regel- und Fantasiekarten (PDF)
        </a>{" "}
        · <a href="./Mini-Decks.pdf#page=9">Lernpass zum Zeichnen</a>
      </p>
      <p>
        Jedes Deck enthält die gleiche A6-Regelkarte. Druckt beidseitig in
        Originalgröße und wendet an der langen Kante. Die Fantasiekarte liegt
        mitten im Spielstapel. Erzähle oder zeichne deine Idee für einen Punkt.
      </p>
      <section className="sets-package">
        <DeckProduct />
        <div>
          <small>Alle Lernziele</small>
          <h2>Komplettpaket</h2>
          <p>
            <b>
              {sets.length} Decks · {sets.reduce((n, set) => n + set.count, 0)}{" "}
              Karten im Studio
            </b>
          </p>
          <p>
            Im Paket kommt ein eigener Stapel Aktionskarten dazu. Damit könnt
            ihr zum Beispiel einen Tipp verschenken oder eine Zusatzfrage
            ziehen.
          </p>
          <details>
            <summary>Die fünf Aktionsarten</summary>
            {actions.map(([title, body]) => (
              <p key={title}>
                <b>{title}</b> · {body}
              </p>
            ))}
          </details>
        </div>
      </section>
      <h2>Einzeldecks</h2>
      <p>
        Die Regelkarte ist die Anleitung. Legt sie neben den Stapel. Die letzten
        vier Aufgaben bilden den Abschlusstest.
      </p>
      <div className="sets-grid">
        {sets.map((set) => {
          const [number, title] = set.name.split(" · ");
          return (
            <section key={set.id}>
              <DeckProduct set={set} />
              <div className="sets-band" style={{ background: set.color }}>
                <Layers size={19} /> Deck {number}
                <span>{set.count - 1} Spielkarten + Regelkarte</span>
              </div>
              <div className="sets-info">
                <h3>{title}</h3>
                <p>{set.target}</p>
                <p>
                  <b>Vorkenntnisse</b> · {set.required}
                </p>
                <details>
                  <summary>
                    {set.topics.length} Themen und Kartenarten{" "}
                    <span className="sets-context">für Deck {number}</span>
                  </summary>
                  <ul>
                    {set.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
