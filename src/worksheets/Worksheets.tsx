import { useState } from "react";
import { Download, ExternalLink, FileText, Palette, Scissors, Sparkles, RotateCcw, Eye, ArrowRight, BookOpen, Award } from "lucide-react";
import sets from "../cardSets.json";
import pack from "./catalogue.json";
import { paintMatches, toggleSquare, squareAt } from "./painting";

const root = new URL(import.meta.env.DEV ? "/" : "../", import.meta.url);
const asset = (file: string) => {
  const url = new URL(pack.base + file, root);
  url.searchParams.set("v", pack.sourceFingerprint.slice(0, 12));
  return url.href;
};
const brand = (file: string) => new URL("worksheets/brand/" + file, root).href;
const badges = ["Entdecken", "Wege malen", "Bunt ausmalen", "Felder finden", "Schatzsuche"];

function PaintingBoard() {
  const [index, setIndex] = useState(0), [painted, setPainted] = useState<string[]>([]);
  const [example, showExample] = useState(false), [focus, setFocus] = useState("a8");
  const task = pack.interactive[index], correct = paintMatches(painted, task.targetSquares);
  function reset() { setPainted([]); showExample(false); }
  const feedback = example ? "Beispiel eingeblendet. Leere das Brett und probiere es danach selbst."
    : correct ? "Deine Spur passt! Probiere jetzt eine andere Form."
    : painted.length >= task.targetSquares.length ? "Noch nicht ganz: Schau auf die Richtung. Tippe ein Feld erneut an, um es zu radieren."
    : "Tippe die Felder deiner Spur an. Erneutes Tippen radiert. Die Rückmeldung erscheint, wenn die Spur vollständig ist.";
  return <section className="ws-play" aria-labelledby="ws-paint-title">
    <div className="ws-play-copy">
      <span className="ws-eyebrow"><Palette size={18} aria-hidden="true" /> Erst ausprobieren</span>
      <h2 id="ws-paint-title">Mach das Brett bunt!</h2><p>Linie, Reihe oder Diagonale? Der Kreis zeigt deinen Start.</p>
      <div className="ws-paint-tabs" aria-label="Malaufgabe wählen">{pack.interactive.map((item, i) => <button key={item.id} aria-pressed={i === index} onClick={() => {setIndex(i); reset();}}>{item.title}</button>)}</div>
      <h3>{task.title}</h3><p>{task.instruction}</p><p className="ws-paint-count">{painted.length} von {task.targetSquares.length} Feldern bemalt</p>
      <p role="status" className={correct && !example ? "ws-feedback success" : "ws-feedback"}>{feedback}</p>
      <div className="ws-paint-tools"><button onClick={reset}><RotateCcw size={17} aria-hidden="true" /> Neu malen</button><button onClick={() => {setPainted([...task.targetSquares]);showExample(true);}}><Eye size={17} aria-hidden="true" /> Beispiel zeigen</button></div>
      <small>Kein Zeitdruck. Probiere alle Spuren aus!</small>
    </div>
    <div className="ws-paint-stage"><div role="grid" aria-label="Malbrett" aria-multiselectable="true" className="ws-paint-grid">
      {Array.from({length: 8},(_,row) => <div role="row" key={row}>{Array.from({length: 8},(_,col) => {
        const square = squareAt(row,col), selected = painted.includes(square);
        return <button key={square} role="gridcell" data-square={square} aria-selected={selected}
          aria-label={`Feld ${square}${square === task.seed ? ", Start im Kreis" : ""}${selected ? ", bemalt" : ""}`}
          tabIndex={square === focus ? 0 : -1} className={`${(row+col)%2 ? "dark" : "light"} ${selected ? "painted" : ""}`}
          onFocus={() => setFocus(square)} onClick={() => {setPainted(toggleSquare(painted,square));showExample(false);}}
          onKeyDown={(e) => {
            const delta:Record<string,[number,number]>={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
            if (!delta[e.key]) return;e.preventDefault();const [dr,dc]=delta[e.key];
            const next=squareAt(Math.max(0,Math.min(7,row+dr)),Math.max(0,Math.min(7,col+dc)));setFocus(next);
            e.currentTarget.closest('.ws-paint-grid')?.querySelector<HTMLButtonElement>(`[data-square="${next}"]`)?.focus();
          }}>{square === task.seed && <span className="ws-start-ring" aria-hidden="true" />}{selected && <span className="ws-paint-dot" aria-hidden="true">●</span>}</button>;
      })}</div>)}
    </div><span className="ws-board-note">Sicht von Weiß · Pfeiltasten bewegen, Leertaste malt</span></div>
  </section>;
}

function Craft() {
  const [done,setDone]=useState<number[]>([]);
  return <section className="ws-craft" aria-labelledby="ws-craft-title">
    <div className="ws-craft-art" aria-hidden="true"><Scissors size={40} />
      <svg viewBox="0 0 220 220"><rect x="20" y="20" width="180" height="180" rx="8" fill="#fffaf0" stroke="#67439b" strokeWidth="3"/>
        {Array.from({length:7},(_,i)=><g key={i} stroke="#198277" strokeWidth="1.5" strokeDasharray="4 4"><path d={`M${42.5+i*22.5} 20V200`}/><path d={`M20 ${42.5+i*22.5}H200`}/></g>)}<path d="M155 20H200V65Z" fill="#ffce79" stroke="#67439b" strokeWidth="3"/></svg>
      <span>Falten · öffnen · staunen</span>
    </div>
    <div><span className="ws-eyebrow"><Scissors size={18} aria-hidden="true" /> Bastelwerkstatt</span><h2 id="ws-craft-title">{pack.craft.title}</h2><p>{pack.craft.materials}</p>
      <ol>{pack.craft.steps.map((step,i)=><li key={step}><label><input type="checkbox" checked={done.includes(i)} onChange={()=>setDone(done.includes(i)?done.filter(n=>n!==i):[...done,i])}/><span><b>Schritt {i+1}</b>{step}</span></label></li>)}</ol>
      <p className="ws-craft-hint">Fertig? Dann schicke deine Papiersterne auf eine kleine Brett-Reise!</p>
    </div>
  </section>;
}

export default function Worksheets() {
  const [topic,chooseTopic]=useState(pack.deckId),[page,choosePage]=useState(0);
  const set=sets.find(item=>item.id===topic)!, available=topic===pack.deckId, sheet=pack.sheets[page];
  return <div className="worksheets">
    <section className="ws-hero"><div className="ws-hero-copy">
      <img className="ws-real-logo" src={brand("chessclue-logo.png")} alt="ChessClue" width="1504" height="660"/>
      <span className="ws-eyebrow"><Sparkles size={18} aria-hidden="true" /> Die Entdeckerwerkstatt</span>
      <h1>Arbeitsblätter</h1><p className="ws-hero-title">Bunt denken.<br/>Schach entdecken.</p>
      <p>Ausmalen, ausprobieren und kleine Schach-Abenteuer erleben. Mit dem Einhorn an deiner Seite!</p>
      <button className="ws-primary" onClick={e=>{if(!available){chooseTopic(pack.deckId);return;}e.currentTarget.closest('.worksheets')?.querySelector('#ws-explore')?.scrollIntoView({behavior:'auto',block:'start'});}}>{available?'Zu den 5 Blättern':'Erstes Thema entdecken'} <ArrowRight size={18} aria-hidden="true" /></button>
    </div><img className="ws-hero-art" src={brand("explorer.webp")} alt="Fröhliches ChessClue-Einhorn mit Buntstiften, Papiersternen und einer Bastel-Schatzkiste" width="1000" height="667"/></section>
    <div className="ws-topic"><label htmlFor="ws-topic">Lernthema</label><select id="ws-topic" value={topic} onChange={e=>{chooseTopic(e.target.value);choosePage(0);}}>{sets.map(item=><option key={item.id} value={item.id}>{item.name}{item.id===pack.deckId?" · PDFs verfügbar":" · In Vorbereitung"}</option>)}</select><p><b>{set.target}</b> · Vorkenntnisse: {set.required}</p></div>
    {!available ? <p role="status" className="ws-planned">In Vorbereitung. Für dieses Thema sind noch keine PDFs verfügbar. Auch dieses Paket erhält fünf farbige Arbeitsblätter, Lösungen und eine A4-Präsentationshilfe.</p> : <>
      <PaintingBoard />
      <section id="ws-explore" className="ws-preview" aria-labelledby="ws-preview-title">
        <span className="ws-eyebrow"><BookOpen size={18} aria-hidden="true" /> Dein Papier-Abenteuer</span><h2 id="ws-preview-title">Fünf Blätter. Viele Aha-Momente.</h2><p>In Farbe gestaltet · A4 · Bei 100 % / tatsächlicher Größe drucken</p>
        <div className="ws-sheet-trail" aria-label="Arbeitsblatt wählen">{pack.sheets.map((item,i)=><button key={item.id} aria-pressed={page===i} onClick={()=>choosePage(i)}><span className="ws-step-number">{i+1}</span><img src={asset(item.preview)} alt="" width="636" height="900" loading="lazy"/><b>{badges[i]}</b></button>)}</div>
        <label className="ws-compact-label" htmlFor="ws-page">Blatt auswählen</label><select id="ws-page" value={page} onChange={e=>choosePage(Number(e.target.value))}>{pack.sheets.map((item,i)=><option key={item.id} value={i}>{i+1}. {item.title}</option>)}</select>
        <div className="ws-sheet"><img className="ws-paper-preview" src={asset(sheet.preview)} alt={`Blatt ${page+1}: ${sheet.title}. Die Aufträge gibt es auch als Text.`} width="636" height="900"/>
          <div className="ws-preview-copy"><span className="ws-eyebrow">Mission {page+1} von 5</span><h3>{sheet.title}</h3><p>{sheet.goal}</p><p>{sheet.subtitle}</p>
            <a className="ws-primary" href={asset(sheet.file)} download={`ChessClue-01-Blatt-${page+1}.pdf`}><Download size={18} aria-hidden="true"/>Einzelblatt herunterladen</a>
            <a href={asset(sheet.file)} target="_blank" rel="noopener noreferrer">Einzelblatt ansehen (PDF, neuer Tab)</a>
            <div className="ws-rhyme"><img src={brand("unicorn.png")} alt="" width="152" height="180"/><div><b>Ein Reim zum Merken</b><p>{pack.rhyme}</p></div></div>
            <details><summary>Aufträge als Text</summary><p><b>Entdecken:</b> {sheet.example}</p><p><b>Merken:</b> {sheet.remember}</p>{sheet.tasks.map(t=><p key={t.title}><b>{t.title}:</b> {t.prompt}</p>)}<p><b>Zeigen &amp; erzählen:</b> {sheet.transfer}</p><p>Für räumliche Aufgaben das Bild oder ein echtes Brett mit einer zweiten Person verwenden.</p></details>
          </div>
        </div>
      </section>
      <section className="ws-pdf-section" aria-labelledby="ws-pdf-title"><h2 id="ws-pdf-title">Alles für eure Entdeckerrunde</h2><div className="ws-downloads" aria-label="PDF-Paket">{pack.documents.map(doc=><article key={doc.id}><FileText aria-hidden="true" size={26}/><h3>{doc.title}</h3><p>{doc.pages} {doc.pages===1?"Seite":"Seiten"} · {doc.format}</p><a href={asset(doc.file)} download={`ChessClue-01-${doc.id}.pdf`}><Download size={17} aria-hidden="true"/>{doc.title} herunterladen</a><a href={asset(doc.file)} target="_blank" rel="noopener noreferrer"><ExternalLink size={17} aria-hidden="true"/>{doc.title} ansehen (PDF, neuer Tab)</a></article>)}</div></section>
      <Craft /><p className="ws-status">{pack.status}. Vorlesen, Zeigen und Diktieren sind erlaubt.</p>
    </>}
    <section className="ws-certificate" aria-labelledby="ws-certificate-title"><Award size={54} aria-hidden="true"/><div><span className="ws-eyebrow">Ein besonderer Moment</span><h2 id="ws-certificate-title">{pack.certificate.title}</h2><p>Für die bestandene ChessClue Schach-Grundprüfung.</p><p>{pack.certificate.instruction}</p><a className="ws-primary" href={asset(pack.certificate.file)} download="ChessClue-Zertifikat-Grundpruefung.pdf"><Download size={18} aria-hidden="true"/>Zertifikat herunterladen</a> <a href={asset(pack.certificate.file)} target="_blank" rel="noopener noreferrer">Zertifikat ansehen (PDF, neuer Tab)</a></div></section>
    <details className="ws-pattern"><summary>Ein vertrauter Aufbau für alle Lernthemen</summary><p>Entdecken → Ausprobieren → Gestalten → Erklären. Zu jedem Paket gehören getrennte Lösungen und eine grafische A4-Hilfe mit Unterthemen, Reim und Bastelidee. Aktuell ist Thema 01 verfügbar.</p></details>
  </div>;
}
