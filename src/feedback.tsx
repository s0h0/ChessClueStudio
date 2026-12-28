import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ThumbsUp, ThumbsDown, MessageSquare, Copy, Check } from "lucide-react";
import "./feedback.css";

type Note = { vote: "up" | "down" | null; comment: string };
const empty: Note = { vote: null, comment: "" };
const Notes = createContext<Map<string, Note> | null>(null);

// One in-memory collection per mounted app. Never store notes in cards or progress.
export function FeedbackSession({ children }: { children: ReactNode }) {
  const notes = useRef(new Map<string, Note>());
  return <Notes.Provider value={notes.current}>{children}</Notes.Provider>;
}
export function useClearFeedback() {
  const notes = useContext(Notes);
  return (scope?: { cards: { id: string }[]; languages: string[] }) => {
    if (!scope) return notes?.clear();
    for (const { id } of scope.cards)
      for (const lang of scope.languages)
        notes?.delete(JSON.stringify([id, lang]));
  };
}

export function CardFeedback({
  id,
  lang = "de",
}: {
  id: string;
  lang?: string;
}) {
  const key = JSON.stringify([id, lang]);
  return <Controls key={key} identity={key} id={id} lang={lang} />;
}
function Controls({
  identity,
  id,
  lang,
}: {
  identity: string;
  id: string;
  lang: string;
}) {
  const notes = useContext(Notes)!;
  const [note, set] = useState(() => notes.get(identity) ?? empty);
  const [open, toggle] = useState(false);
  const [copy, status] = useState<"idle" | "success" | "manual">("idle");
  const version = useRef(0);
  const panel = useRef<HTMLTextAreaElement>(null);
  const t = (de: string, en: string) => (lang === "de" ? de : en);
  const title = t("Karte bewerten", "Rate card");
  const labels = {
    up: t("Daumen hoch", "Thumbs up"),
    down: t("Daumen runter", "Thumbs down"),
  };
  const text = [
    id + " · " + lang.toUpperCase(),
    note.vote && labels[note.vote],
    note.comment.trim(),
  ]
    .filter(Boolean)
    .join("\n");
  function update(next: Note) {
    version.current++;
    status("idle");
    if (next.vote || next.comment.trim()) notes.set(identity, next);
    else notes.delete(identity);
    set(next);
  }
  const rated = !!(note.vote || note.comment.trim());
  async function copyNote() {
    const v = version.current;
    try {
      await navigator.clipboard.writeText(text);
      if (version.current === v) status("success");
    } catch {
      if (version.current === v) status("manual");
    }
  }
  return (
    <div className="card-feedback" role="group" aria-label={title}>
      <div className="feedback-actions">
        <span>{title}</span>
        {(["up", "down"] as const).map((v) => {
          const Icon = v === "up" ? ThumbsUp : ThumbsDown;
          return (
            <button
              type="button"
              key={v}
              title={labels[v]}
              aria-label={labels[v]}
              aria-pressed={note.vote === v}
              onClick={() =>
                update({ ...note, vote: note.vote === v ? null : v })
              }
            >
              <Icon aria-hidden size={18} />
              {note.vote === v && <Check size={12} aria-hidden />}
            </button>
          );
        })}
        <button
          type="button"
          aria-expanded={open}
          aria-label={t("Kommentar", "Comment")}
          title={t("Kommentar", "Comment")}
          onClick={() => {
            toggle(!open);
            if (!open) requestAnimationFrame(() => panel.current?.focus());
          }}
        >
          <MessageSquare
            size={18}
            aria-hidden
            fill={note.comment.trim() ? "currentColor" : "none"}
          />
        </button>
      </div>
      {(open || rated) && (
        <div className="feedback-note">
          {open && (
            <label>
              {t("Kommentar", "Comment")} · {note.comment.length}/500
              <textarea
                ref={panel}
                value={note.comment}
                autoComplete="off"
                spellCheck={false}
                rows={3}
                maxLength={500}
                placeholder={t(
                  "Was war hilfreich oder unklar?",
                  "What helped or felt unclear?",
                )}
                onChange={(e) => update({ ...note, comment: e.target.value })}
              />
            </label>
          )}
          <p>
            {t(
              "Nur bis zum Neuladen in diesem Tab. Zum Weitergeben kopieren. Keine persönlichen Daten eintragen.",
              "Kept in this tab until reload. Copy to share. Leave out personal details.",
            )}
          </p>
          {rated && (
            <div className="feedback-actions">
              <button type="button" onClick={copyNote}>
                <Copy size={16} aria-hidden />
                {t("Feedback kopieren", "Copy feedback")}
              </button>
              <button
                type="button"
                onClick={() => {
                  update(empty);
                  toggle(false);
                }}
              >
                {t("Löschen", "Clear")}
              </button>
            </div>
          )}
          <div aria-live="polite">
            {copy === "success" &&
              t("Mit Kartenkennung kopiert.", "Copied with card ID.")}
            {copy === "manual" && (
              <label>
                {t("Bitte selbst kopieren", "Copy manually")}
                <textarea
                  readOnly
                  value={text}
                  onFocus={(e) => e.target.select()}
                />
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
