import { useEffect, useRef, useState } from "react";
import { Flag, Plus, Pencil } from "lucide-react";
import {
  initial,
  key,
  kinds,
  parsePlan,
  phases,
  save,
  serialize,
  states,
  type Task,
} from "./salesPlanModel";
import "./sales.css";
function read() {
  try {
    const raw = localStorage.getItem(key);
    return {
      raw,
      tasks: raw === null ? initial : parsePlan(raw),
      failed: false,
    };
  } catch {
    return { raw: null, tasks: [], failed: true };
  }
}
export default function SalesPlan() {
  const [{ raw, tasks, failed }, setPlan] = useState(read);
  const [filter, filterBy] = useState("Alle");
  const [draft, edit] = useState<Task>();
  const dialog = useRef<HTMLDialogElement>(null);
  const selectedFilter = useRef<HTMLButtonElement>(null);
  const [error, warn] = useState("");
  useEffect(() => {
    if (draft) dialog.current?.showModal();
  }, [draft?.id]);
  function commit(rows: Task[]) {
    try {
      const next = save(rows, raw);
      setPlan({ tasks: parsePlan(next), raw: next, failed: false });
      warn("");
      dialog.current?.close();
      edit(undefined);
    } catch (e) {
      warn(
        e instanceof Error && e.message === "conflict"
          ? "Plan in einem anderen Tab geändert. Bitte neu laden."
          : "Speichern fehlgeschlagen. Speicherplatz und Eingaben prüfen (max. 250 Aufgaben).",
      );
    }
  }
  const done = tasks.filter((t) => t.status === "Erledigt").length;
  const blocked = tasks.filter((t) => t.status === "Blockiert").length;
  const ordered = phases.flatMap((p) => tasks.filter((t) => t.phase === p));
  const next = ordered.find((t) => t.status !== "Erledigt");
  const existing = tasks.some((t) => t.id === draft?.id);
  return (
    <main className="sales" lang="de">
      <header>
        <div>
          <small>MANAGEMENT &amp; ADMIN</small>
          <h1>Erster Verkauf</h1>
        </div>
        {!failed && (
          <button
            className="primary"
            onClick={() =>
              edit({
                id: crypto.randomUUID(),
                title: "",
                note: "",
                phase: next?.phase ?? phases[0],
                status: "Offen",
                kind: "Aktion",
              })
            }
          >
            <Plus />
            Aufgabe hinzufügen
          </button>
        )}
      </header>
      {failed ? (
        <p role="alert">
          Der lokale Plan konnte nicht gelesen werden. Browserspeicher prüfen.
          Die Daten bleiben unverändert.
        </p>
      ) : (
        <>
          <section className="sales-progress">
            <strong>
              <Flag /> Kartenspiel · {done} von {tasks.length} erledigt
            </strong>
            <progress
              aria-label="Erledigte Aufgaben"
              value={done}
              max={tasks.length || 1}
            />
            <div>{blocked} blockiert</div>
            {next ? (
              <p>
                Als Nächstes
                {next.status === "Blockiert"
                  ? " die Blockade lösen"
                  : ""} · <b>{next.title}</b>
              </p>
            ) : (
              <p>
                {tasks.length
                  ? "Alle Aufgaben abgehakt."
                  : "Lege deine erste Aufgabe an."}
              </p>
            )}
          </section>
          <div className="bar">
            {["Alle", "Ausstehend", "Blockiert", "Erledigt"].map((f) => (
              <button
                key={f}
                ref={filter === f ? selectedFilter : null}
                aria-pressed={filter === f}
                onClick={() => filterBy(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {!draft && error && (
            <p
              role="alert"
              ref={(el) => el?.scrollIntoView({ block: "nearest" })}
            >
              {error}
            </p>
          )}
          {phases.map((phase, i) => {
            const rows = tasks.filter(
              (t) =>
                t.phase === phase &&
                (filter === "Alle" ||
                  (filter === "Ausstehend"
                    ? t.status !== "Erledigt"
                    : filter === t.status)),
            );
            return rows.length ? (
              <section key={phase}>
                <h2>
                  0{i + 1} · {phase}
                </h2>
                {rows.map((t) => (
                  <div className="sale-task" key={t.id}>
                    <div>
                      <small>{t.kind}</small>
                      <h3>{t.title}</h3>
                      {t.note && <p>{t.note}</p>}
                    </div>
                    <select
                      aria-label={"Status für " + t.title}
                      value={t.status}
                      data-state={t.status}
                      onChange={(e) => {
                        const control = e.currentTarget;
                        requestAnimationFrame(() => {
                          if (!control.isConnected)
                            selectedFilter.current?.focus();
                        });
                        commit(
                          tasks.map((r) =>
                            r.id === t.id
                              ? {
                                  ...t,
                                  status: e.target.value as Task["status"],
                                }
                              : r,
                          ),
                        );
                      }}
                    >
                      {states.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      aria-label={"Bearbeiten · " + t.title}
                      onClick={() => edit(t)}
                    >
                      <Pencil size={18} />
                    </button>
                  </div>
                ))}
              </section>
            ) : null;
          })}
          {(!tasks.length ||
            (filter === "Blockiert" && !blocked) ||
            (filter === "Erledigt" && !done) ||
            (filter === "Ausstehend" && done === tasks.length)) && (
            <p>Keine passenden Aufgaben.</p>
          )}
          <p>
            Nur in diesem Browser gespeichert, unverschlüsselt und getrennt vom
            Studio-Tresor. Keine vertraulichen Daten eintragen. Für den
            Gerätewechsel den Plan als Datei sichern.
          </p>
          <div className="bar">
            <button
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([serialize(tasks)], { type: "application/json" }),
                );
                a.download = "ChessClue-Verkaufsplan.json";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 30000);
              }}
            >
              Plan exportieren
            </button>
            <label>
              Plan importieren
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  try {
                    if (file.size > 3000000) throw Error();
                    const rows = parsePlan(await file.text());
                    if (
                      confirm(
                        "Lokalen Plan durch " +
                          rows.length +
                          " Aufgaben aus der Datei ersetzen?",
                      )
                    ) {
                      commit(rows);
                      filterBy("Alle");
                    }
                  } catch {
                    warn("Ungültige Plandatei. Keine Änderung.");
                  }
                }}
              />
            </label>
          </div>
        </>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="sale-title"
        onCancel={() => edit(undefined)}
      >
        {draft && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.title.trim()) return;
              commit(
                existing
                  ? tasks.map((t) => (t.id === draft.id ? draft : t))
                  : [...tasks, draft],
              );
              filterBy("Alle");
            }}
          >
            <h2 id="sale-title">
              {existing ? "Aufgabe bearbeiten" : "Neue Aufgabe"}
            </h2>
            <label>
              Titel
              <input
                autoFocus
                required
                maxLength={120}
                value={draft.title}
                onChange={(e) => edit({ ...draft, title: e.target.value })}
              />
            </label>
            <small>
              Nur lokal gespeichert · Keine vertraulichen Daten eingeben
            </small>
            <label>
              Notizen
              <textarea
                rows={4}
                maxLength={1200}
                value={draft.note}
                onChange={(e) => edit({ ...draft, note: e.target.value })}
              />
            </label>
            {(
              [
                ["Phase", "phase", phases],
                ["Art", "kind", kinds],
                ["Status", "status", states],
              ] as const
            ).map(([label, k, options]) => (
              <label key={k}>
                {label}
                <select
                  value={draft[k]}
                  onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                >
                  {options.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            ))}
            {error && <p role="alert">{error}</p>}
            <div className="bar">
              <button className="primary" disabled={!draft.title.trim()}>
                Speichern
              </button>
              <button
                type="button"
                onClick={() => {
                  dialog.current?.close();
                  edit(undefined);
                }}
              >
                Abbrechen
              </button>
              {existing && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Aufgabe wirklich löschen?"))
                      commit(tasks.filter((t) => t.id !== draft.id));
                  }}
                >
                  Löschen
                </button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </main>
  );
}
