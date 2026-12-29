import { useState } from "react";
import { Download, ExternalLink, FileText, Presentation, Printer } from "lucide-react";
import sets from "../cardSets.json";
import pack from "./catalogue.json";

// Vite's production chunks live in assets/, including when opened from spiel/.
const root = new URL(import.meta.env.DEV ? "/" : "../", import.meta.url);
const asset = (file: string) => new URL(pack.base + file, root).href;

export default function Worksheets() {
  const [topic, chooseTopic] = useState(pack.deckId);
  const [page, choosePage] = useState(0);
  const set = sets.find((item) => item.id === topic)!;
  const available = topic === pack.deckId;
  const sheet = pack.sheets[page];
  return (
    <div className="worksheets">
      <section className="ws-intro">
        <small>ChessClue · Für Schule und zu Hause</small>
        <h1>Arbeitsblätter</h1>
        <p>Entdecken, ausprobieren, erklären: fünf A4-Seiten pro Lernthema.
          Mit getrennten Lösungen und einer Präsentationshilfe für Lehrkräfte und Eltern.</p>
        <p className="ws-print"><Printer aria-hidden="true" size={20} />
          Schwarz-Weiß · 100 % / Tatsächliche Größe · Ohne Zeitdruck</p>
      </section>
      <div className="ws-topic">
        <label htmlFor="ws-topic">Lernthema</label>
        <select id="ws-topic" value={topic} onChange={(e) => { chooseTopic(e.target.value); choosePage(0); }}>
          {sets.map((item) => <option key={item.id} value={item.id}>
            {item.name}{item.id === pack.deckId ? " · PDFs verfügbar" : " · In Vorbereitung"}
          </option>)}
        </select>
      </div>
      <section aria-labelledby="ws-goal">
        <h2 id="ws-goal">{set.name}</h2>
        <p>{set.target}</p>
        <p><b>Vorkenntnisse:</b> {set.required}</p>
        {!available ? <p role="status" className="ws-planned">
          In Vorbereitung. Für dieses Thema sind noch keine PDFs verfügbar.
          Geplant sind fünf Arbeitsblätter, getrennte Lösungen und eine Präsentationshilfe nach derselben Struktur.
        </p> : <>
          <p className="ws-status">{pack.status}. Vorlesen, Zeigen und Diktieren sind erlaubt.
            Die Blätter verändern keine digitalen Lernstände oder Spielpunkte.</p>
          <div className="ws-downloads" aria-label="PDF-Paket">
            {pack.documents.map((doc) => {
              const Icon = doc.id === "presentation" ? Presentation : FileText;
              return <article key={doc.id}>
                <Icon aria-hidden="true" size={28} />
                <h3>{doc.title}</h3>
                <p>{doc.pages} {doc.id === "presentation" ? "Folien" : "Seiten"} · {doc.format}</p>
                <a href={asset(doc.file)} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={17} aria-hidden="true" /> {doc.title} ansehen (PDF, neuer Tab)
                </a>
                <a href={asset(doc.file)} download={`ChessClue-01-${doc.id}.pdf`}>
                  <Download size={17} aria-hidden="true" /> {doc.title} herunterladen
                </a>
              </article>;
            })}
          </div>
          <section className="ws-preview" aria-labelledby="ws-preview-title">
            <h2 id="ws-preview-title">In die Arbeitsblätter schauen</h2>
            <label htmlFor="ws-page">Blatt auswählen</label>
            <select id="ws-page" value={page} onChange={(e) => choosePage(Number(e.target.value))}>
              {pack.sheets.map((item, index) => <option key={item.id} value={index}>
                {index + 1}. {item.title}
              </option>)}
            </select>
            <div className="ws-sheet">
              <img src={asset(sheet.preview)} alt={`Blatt ${page + 1}: ${sheet.title}. Vollständige Aufträge stehen auch in der Textfassung.`} width="636" height="900" />
              <div>
                <small>Blatt {page + 1} von 5</small>
                <h3>{sheet.title}</h3>
                <p>{sheet.goal}</p>
                <p>{sheet.subtitle}</p>
                <a href={asset(sheet.file)} target="_blank" rel="noopener noreferrer">Einzelblatt ansehen (PDF, neuer Tab)</a>
                <a href={asset(sheet.file)} download={`ChessClue-01-Blatt-${page + 1}.pdf`}>Einzelblatt herunterladen</a>
                <details>
                  <summary>Aufträge als Text</summary>
                  <p><b>Entdecken:</b> {sheet.example}</p>
                  <p><b>Merken:</b> {sheet.remember}</p>
                  {sheet.tasks.map((task) => <p key={task.title}><b>{task.title}:</b> {task.prompt}</p>)}
                  <p><b>Zeigen &amp; erzählen:</b> {sheet.transfer}</p>
                  <p>Die Textfassung enthält die Aufträge. Für die räumlichen Aufgaben bitte das Bild oder ein echtes Brett mit einer zweiten Person verwenden.</p>
                </details>
              </div>
            </div>
          </section>
        </>}
        <details className="ws-pattern">
          <summary>Die gemeinsame Struktur für alle Lernthemen</summary>
          <ol><li>Ein Ziel und ein Beispiel entdecken.</li><li>Zwei passende Aufgaben ausprobieren.</li><li>Eine eigene Idee zeigen und erklären.</li><li>Hilfe und weiteren Übungsbedarf festhalten.</li></ol>
          <p>Jedes Paket erhält getrennte Lösungen und eine Präsentationshilfe: Hauptthema, Unterthemen, Zeigen, Fragen und Beobachten. Aktuell ist Thema 01 verfügbar.</p>
        </details>
      </section>
    </div>
  );
}
