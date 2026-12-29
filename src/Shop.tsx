import { useState, useRef } from "react";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Layers,
  Monitor,
  Package,
  Swords,
} from "lucide-react";
import unicorn from "./assets/unicorn.png";
import items from "./shop.json";

const categories = [...new Set(items.map((item) => item.format))];
const icons: Record<string, typeof Layers> = {
  Kartenspiele: Swords,
  "Bücher & Druck": BookOpen,
  "Sets & Zubehör": Package,
  Digital: Monitor,
  "Kurse & Service": GraduationCap,
};
const colors = [
  "#6139a8",
  "#a43d46",
  "#15605e",
  "#903b78",
  "#325795",
  "#166346",
  "#73401f",
];
export function Shop() {
  const [audience, select] = useState("Alle");
  const [category, choose] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const [query, search] = useState("");
  const term = query.trim().toLocaleLowerCase("de");
  const visible = items.filter(
    (item) =>
      (audience === "Alle" || item.groups.includes(audience)) &&
      (!category || category === item.format) &&
      [item.name, item.format, item.description, item.example].some((text) =>
        text.toLocaleLowerCase("de").includes(term),
      ),
  );
  return (
    <section id="kaufen" aria-labelledby="shop-title">
      <div className="shop-intro">
        <small>ChessClue · Produktvorschau</small>
        <h1 id="shop-title">Shop</h1>
        <p>
          Entdecke Spielideen, Lernmaterial und Kurse für zu Hause, Schule und
          Verein. Alle Angebote sind Entwürfe. Bestellungen sind derzeit nicht
          möglich.
        </p>
        <a href="#regeln">
          Zwei Karten ausprobieren <ArrowRight size={18} />
        </a>
      </div>
      <div className="shop-controls">
        <div className="shop-filter" role="group" aria-label="Zielgruppe">
          {["Alle", "Zu Hause", "Schule", "Verein"].map((group) => (
            <button
              key={group}
              aria-pressed={group === audience}
              onClick={() => select(group)}
            >
              {group}
            </button>
          ))}
        </div>
        <select
          aria-label="Kategorie"
          value={category}
          onChange={(event) => choose(event.target.value)}
        >
          <option value="">Alle Kategorien</option>
          {categories.map((group) => (
            <option key={group}>{group}</option>
          ))}
        </select>
        <input
          type="search"
          ref={field}
          aria-label="Shop durchsuchen"
          value={query}
          onChange={(event) => search(event.target.value)}
          placeholder="Angebote suchen …"
        />
      </div>
      <div className="shop-count">
        <p role="status">
          {visible.length
            ? visible.length + " Demoartikel"
            : "Keine Treffer. Ändere die Suche oder die Filter."}
        </p>
        {(audience !== "Alle" || category || query) && (
          <button
            onClick={() => {
              select("Alle");
              choose("");
              search("");
              field.current?.focus();
            }}
          >
            Alles zurücksetzen
          </button>
        )}
      </div>
      <div className="shop-grid">
        {visible.map(({ id, name, format, description, example, groups }) => {
          const Icon = icons[format] ?? Layers;
          return (
            <article key={id}>
              <div className="shop-stage" aria-hidden="true">
                <div
                  className="shop-box"
                  style={{
                    backgroundColor: colors[(id - 1) % colors.length],
                  }}
                >
                  <span>ChessClue</span>
                  {id === 1 ? (
                    <img src={unicorn} alt="" width="58" height="58" />
                  ) : (
                    <Icon size={48} strokeWidth={1.6} />
                  )}
                  <b>{name}</b>
                </div>
              </div>
              <div className="shop-info">
                <small>{format}</small>
                <h2>{name}</h2>
                <p>{description}</p>
                <p className="shop-audience">{groups.join(" · ")}</p>
                <details>
                  <summary aria-label={`Beispiel ansehen – ${name}`}>
                    Beispiel ansehen
                  </summary>
                  <p>{example}</p>
                </details>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
