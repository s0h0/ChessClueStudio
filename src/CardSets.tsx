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
        <a href="./ChessClue-Geschichtenkarte-A6.pdf">Geschichtenkarte A6 (PDF)</a> ·{" "}
        <a href="./Regel-und-Fantasiekarten.pdf">
          Alle Regel- und Fantasiekarten (PDF)
        </a>{" "}
        · <a href="./Mini-Decks.pdf#page=9">Lernpass zum Zeichnen</a>
      </p>
      <p>
        Auf die Regelkarte folgt in jedem Deck die Geschichte „Wo ist die Krone?“. Beide Karten haben das Format A6. Druckt beidseitig in
        Originalgröße und wendet an der langen Kante. Die Fantasiekarte liegt
        mitten im Spielstapel. Erzähle oder zeichne deine Idee für einen Punkt.
      </p>
      <p>
        <b>Wettkampf</b> · Jede richtige Antwort gibt 1 Punkt. Falsch oder gepasst? 0 Punkte.
        Die goldenen Glühbirnen zählen nur beim Üben. Jede steht für einen Übungsstern.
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
        Jedes Deck ist einzeln spielbar. Wählt euer Thema und beginnt mit der
        Regelkarte und der Geschichte. Spielt die Aufgaben beim ersten Mal
        der Reihe nach. Die Tipps erklären neue Schachwörter und Züge.
        Legt beide Karten neben den Stapel.
        Die Geschichte bringt keine Punkte. Legt sie vor der Zuordnung der Merksprüche und dem Abschlusstest weg.
      </p>
      <div className="sets-grid">
        {sets.map((set) => {
          const [number, title] = set.name.split(" · ");
          return (
            <section key={set.id}>
              <DeckProduct set={set} />
              <div className="sets-band" style={{ background: set.color }}>
                <Layers size={19} /> Deck {number}
                <span>{set.count - 2} Spielkarten + 2 Beilagen</span>
              </div>
              <div className="sets-info">
                <h3>{title}</h3>
                <p>{set.target}</p>
                <a href={`./Deck-${number}.pdf`}>
                  Deck {number} als Druckmuster (PDF)
                </a>
                {set.id === "mini-07" && (
                  <div>
                    <a href="./Deck-07-Extra.pdf">16 Zusatzrätsel zu Deck 07 (PDF)</a>
                  </div>
                )}
                <p>
                  <b>Einstieg</b> · {set.start}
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
