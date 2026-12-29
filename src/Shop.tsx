import { Checkout, root } from "./Checkout";
import { useEffect, useState, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Inquiry } from "./Inquiry";
import { Practice } from "./Practice";
import items from "./shop.json";
import { shopImages } from "./shopImages";

const categories = [...new Set(items.map((item) => item.format))];
export function Shop({ rules }: { rules: React.ReactNode }) {
  const [online, setOnline] = useState(false),
    [checkout, setCheckout] = useState(false);
  useEffect(() => {
    if (!root) return;
    const controller = new AbortController();
    fetch(root + "/api/v1/products", {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
    })
      .then(async (r) => {
        if (!r.ok) return;
        const data = await r.json();
        if (
          data.version !== 1 ||
          JSON.stringify(data.products) !== JSON.stringify(items)
        )
          return;
        setOnline(data.inquiries === true);
        setCheckout(
          data.checkout === true &&
            import.meta.env.VITE_TEST_CHECKOUT === "true",
        );
      })
      .catch(() => setOnline(false));
    return () => controller.abort();
  }, []);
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
          Entdecke Spielideen, Lernmaterial und digitale Angebote für zu Hause,
          Schule und Verein. Alle Angebote sind Entwürfe. Bestellungen sind
          derzeit nicht möglich.
        </p>
        <a href="#kartenspiele">
          Card Game entdecken <ArrowRight size={18} />
        </a>
        {" · "}
        <a href="#regeln">
          Online-Regeln ausprobieren <ArrowRight size={18} />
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
        {visible.map(
          ({ id, name, format, description, example, groups, price }) => {
            const image = shopImages[id];
            return (
              <article
                key={id}
                className={id === 1 ? "shop-featured" : undefined}
              >
                <figure className="shop-product-scene">
                  <img
                    src={image.src}
                    srcSet={`${image.small} 768w, ${image.src} 1536w`}
                    sizes={
                      id === 1
                        ? "(min-width: 1100px) 570px, (min-width: 760px) 55vw, 100vw"
                        : "(min-width: 1100px) 330px, (min-width: 760px) 33vw, (min-width: 560px) 50vw, 100vw"
                    }
                    width="1536"
                    height="1024"
                    alt={image.alt}
                    decoding="async"
                    fetchPriority={id === 1 ? "high" : "auto"}
                  />
                  <figcaption>{image.caption}</figcaption>
                </figure>
                <div className="shop-info">
                  <small>{format}</small>
                  <h2>{name}</h2>
                  {id === 1 && (
                    <a className="sets-link" href="#kartenspiele/basics">
                      Kartensets ansehen <ArrowRight size={17} />
                    </a>
                  )}
                  <strong>
                    {(price / 100).toFixed(2).replace(".", ",")} €
                    {id === 4 ? " monatlich" : ""}
                  </strong>
                  <p>{description}</p>
                  <p className="shop-audience">{groups.join(" · ")}</p>
                  <details>
                    <summary aria-label={`Beispiel ansehen – ${name}`}>
                      Beispiel ansehen
                    </summary>
                    <p>{example}</p>
                  </details>
                  {id <= 2 && (
                    <details>
                      <summary>ClueCards · Spielregeln</summary>
                      {rules}
                    </details>
                  )}
                  {id === 1 && (
                    <details>
                      <summary>Proberunde am Tisch</summary>
                      <Practice />
                    </details>
                  )}
                  {checkout && id === 1 && <Checkout />}
                  <Inquiry online={online} id={id} name={name} />
                </div>
              </article>
            );
          },
        )}
      </div>
    </section>
  );
}
