import { useState, useRef } from "react";
import { Question } from "../pool/Player";
import { example, accepts } from "../pool/engine";
import { policy } from "./catalogue";
import {
  advance,
  adventures,
  nextPath,
  savePaths,
  readPaths,
} from "./adventures";
import { cue } from "./profile";
import type { Lang } from "../pool/catalogue";
export function AdventureMap({
  ready,
  lang,
  open,
}: {
  ready: boolean;
  lang: Lang;
  open: (i: number) => void;
}) {
  const log = readPaths(),
    next = nextPath(log);
  return (
    <section className="islands">
      {adventures.map((p, i) => {
        const s = advance(p, log),
          locked = !ready || (next >= 0 && i > next);
        return (
          <section className="island" key={p.number}>
            <small>
              {p.group[0]} · {s.step}/{p.tasks.length}
            </small>
            <h2 id={"adventure-" + i}>
              {p.number}. {p.group[lang === "de" ? 1 : 2]}
            </h2>
            <progress
              aria-label={p.group[lang === "de" ? 1 : 2]}
              value={s.step}
              max={p.tasks.length}
            />
            <button
              aria-describedby={"adventure-" + i}
              disabled={locked}
              onClick={() => open(i)}
            >
              {locked
                ? (lang === "de" ? "Zuerst Abenteuer " : "First complete ") +
                  p.requires
                : s.complete
                  ? lang === "de"
                    ? "Wiederholen"
                    : "Replay"
                  : s.step
                    ? lang === "de"
                      ? "Weiterlernen"
                      : "Continue"
                    : lang === "de"
                      ? "Starten"
                      : "Start"}
            </button>
          </section>
        );
      })}
    </section>
  );
}
export function Adventure({
  index,
  lang,
  close,
}: {
  index: number;
  lang: Lang;
  close: () => void;
}) {
  const p = adventures[index],
    t = (de: string, en: string) => (lang === "de" ? de : en);
  const [saved] = useState(readPaths),
    replay = advance(p, saved).complete;
  const [log, set] = useState(replay ? [] : saved),
    [offline, warn] = useState(false);
  const [response, answer] = useState<string>(),
    busy = useRef(false);
  const s = advance(p, log),
    e = s.task,
    exam = s.step >= p.tasks.length - policy.size,
    worked = !exam && s.step % 3 === 0;
  const value = worked ? example(e) : response;
  const ok = value !== undefined && accepts(e, value);
  const pending = useRef(log),
    hint = useRef(false);
  function persist(v: string) {
    if (busy.current) return false;
    busy.current = true;
    const updated = [
      ...log,
      {
        attempt: crypto.randomUUID(),
        sequence: log.length,
        id: e.family,
        answer: v,
        help: hint.current,
        revision: p.revision,
      },
    ];
    if (!replay) {
      if (JSON.stringify(readPaths()) !== JSON.stringify(log)) {
        close();
        return false;
      }
      warn(!savePaths(updated));
    }
    pending.current = updated;
    return true;
  }
  const commit = () => {
    if (value === undefined || (worked && !persist(value))) return;
    set(pending.current);
    answer(undefined);
    busy.current = false;
    hint.current = false;
    window.scrollTo(0, 0);
  };
  return (
    <section className="adventure">
      <button onClick={close}>← {t("Übersicht", "Map")}</button>
      <h1>
        {p.number}. {p.group[lang === "de" ? 1 : 2]}
      </h1>
      {offline && (
        <p role="alert">
          {t("Nur für diese Sitzung gespeichert.", "Session only.")}
        </p>
      )}
      <p>
        {s.step}/{p.tasks.length} · {s.independent}{" "}
        {t("selbstständig", "independent")} · {s.assisted}{" "}
        {t("angeleitet", "guided")}
      </p>
      {s.complete ? (
        <h2 role="status">
          {t(
            "Geschafft! Zurück zur Karte für dein nächstes Abenteuer.",
            "Complete! Return to the map for your next adventure.",
          )}
        </h2>
      ) : (
        <>
          <strong>
            Clue ·{" "}
            {exam
              ? t("Prüfung ohne Hilfe", "Independent checkpoint")
              : worked
                ? t("Beispiel mit Lösung", "Worked example")
                : s.step % 3 === 1
                  ? t("Mit Anleitung", "Guided practice")
                  : t("Selbst ausprobieren", "Apply it")}
          </strong>
          <Question
            key={log.length}
            e={e}
            lang={lang}
            help={!exam && s.step % 3 === 1}
            reveal={value}
            locked={value !== undefined}
            onHint={() => {
              hint.current = true;
            }}
            submit={(v) => {
              if (value === undefined && persist(v)) {
                answer(v);
                cue(accepts(e, v));
              }
            }}
          />
          {value !== undefined && (
            <button className="cta" onClick={commit}>
              {ok
                ? t("Weiter", "Next")
                : exam
                  ? t("Prüfung neu starten", "Restart checkpoint")
                  : t("Noch einmal", "Retry")}
            </button>
          )}
        </>
      )}
    </section>
  );
}
