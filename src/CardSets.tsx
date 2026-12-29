import { ArrowLeft, Layers } from "lucide-react";
import sets from "./cardSets.json";
import items from "./shop.json";

export default function CardSets() {
  const basics = items.find((item) => item.id === 1)!;
  return (
    <div className="card-sets">
      <a href="#kartenspiele" className="cg-link">
        <ArrowLeft size={18} /> Card Game
      </a>
      <small>{basics.name}</small>
      <h1>Die Kartensets</h1>
      <p>
        <b>
          {sets.length} Mini-Decks · {sets.reduce((n, set) => n + set.count, 0)}{" "}
          Aufgaben
        </b>
      </p>
      <p>
        Jedes Set hat ein eigenes Lernziel. Zusätzlich zu den Aufgaben sind je
        vier Karten für Lernziel, Anleitung, Lernpass und Urkunde vorgesehen.
        Actioncards gibt es nur im Komplettset.
      </p>
      <p>
        <a href="./Mini-Decks.pdf">Konzept der Mini-Decks (PDF)</a> ·{" "}
        <a href="./Deck-01.pdf">Deck 01 als Druckmuster (PDF)</a> ·{" "}
        <a href="./Mini-Decks.pdf#page=9">
          Lernpass für Deck 01 mit Fantasiefrage
        </a>
      </p>
      <p className="cg-note">
        Die Mini-Decks sind eine eigene Serie. Der separate Shop-Entwurf „
        {basics.name}“ umfasst {basics.description}
      </p>
      <div className="sets-grid">
        {sets.map((set) => {
          const [number, title] = set.name.split(" · ");
          return (
            <section key={set.id}>
              <div className="sets-band" style={{ background: set.color }}>
                <Layers size={19} /> Set {number}
                <span>{set.count} Aufgaben</span>
              </div>
              <div className="sets-info">
                <h2>{title}</h2>
                <p>{set.target}</p>
                <p>
                  <b>Vorkenntnisse</b> · {set.required}
                </p>
                <details>
                  <summary>
                    {set.topics.length} Unterthemen{" "}
                    <span className="sets-context">für Set {number}</span>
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
