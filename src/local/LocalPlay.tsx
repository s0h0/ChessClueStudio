import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Plus,
  Trophy,
  Users,
  X,
  RotateCcw,
  Smartphone,
  Star,
} from "lucide-react";
import { icons, nameLimit } from "../online/game";
import { Question } from "../pool/Player";
import { accepts } from "../pool/engine";
import {
  advance,
  deal,
  decks,
  problem,
  standings,
  teamTarget,
  turn,
  type Event,
  type Match,
  type Setup,
  type Seat,
} from "./game";
import unicorn from "../assets/unicorn.png";

const confirmExit = () =>
  window.confirm("Partie beenden? Der Spielstand geht verloren.");
const seat = (i: number): Seat => ({
  name: ["Luna", "Leo", "Mika", "Nora", "Sam", "Kira"][i],
  icon: i,
  deck: "Gemischt",
});
export function LocalPlay({ close }: { close: () => void }) {
  const [setup, setSetup] = useState<Setup>(() => ({
    rounds: 5,
    seats: [seat(0), seat(1)],
    team: false,
    hints: true,
  }));
  const [match, set] = useState<Match>();
  const root = useRef<HTMLElement>(null);
  const { seats, team, rounds, hints } = setup;
  const error = match ? undefined : problem(setup);
  const change = (patch: Partial<Setup>) => setSetup({ ...setup, ...patch });
  const edit = (index: number, patch: Partial<Seat>) =>
    change({
      seats: seats.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    });
  const act = (event: Event) => set((prev) => prev && advance(prev, event));
  const finished =
    match?.step === "scores" && match.answers.length === match.cards.length;
  useEffect(() => {
    window.scrollTo(0, 0);
    root.current
      ?.querySelector<HTMLElement>("[data-step]")
      ?.focus({ preventScroll: true });
  }, [match?.step]);
  const active = !!match && !finished;
  useEffect(() => {
    if (!active) return;
    // The Studio menu lives outside the game's shadow root.
    const guard = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const leaving = event
        .composedPath()
        .some(
          (node) =>
            node instanceof Element &&
            node.matches(
              "#sections button, #sections a, .game-app > header a, .game-app > footer a",
            ),
        );
      if (leaving && !confirmExit()) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("click", guard, true);
    return () => document.removeEventListener("click", guard, true);
  }, [active]);
  const exit = () => {
    if (!match || finished || confirmExit()) close();
  };
  function play(m: Match) {
    const { index, player, card, points, round } = turn(m);
    const feedback = m.step === "feedback";
    const answer = m.answers[index];
    const endOfRound = m.answers.length % seats.length === 0;
    const pointsLabel = points === 1 ? "1 Punkt" : points + " Punkte";
    const next = () => act({ type: "next" });
    if (m.step === "scores") {
      const { rows, total, target } = standings(m);
      const winners = rows
        .filter((r) => r.place === 1)
        .map((r) => r.player.name);
      const title = !finished
        ? "Zwischenstand"
        : team
          ? total >= target
            ? "Ziel erreicht!"
            : "Gut zusammen gespielt!"
          : winners.length > 1
            ? "Geteilter Sieg!"
            : winners[0] + " gewinnt!";
      return (
        <>
          <div className="lp-banner">
            <Trophy size={40} aria-hidden="true" />
            <small>
              Runde {round} von {rounds} ·{" "}
              {finished ? "Endstand" : "Alle waren dran"}
            </small>
            <h2 tabIndex={-1} data-step>
              {title}
            </h2>
            {team ? (
              <>
                <b>
                  {total} von {target} Zielpunkten
                </b>
                <progress
                  value={Math.min(total, target)}
                  max={target}
                  aria-label="Teamziel"
                />
              </>
            ) : (
              finished && winners.length > 1 && <b>{winners.join(" · ")}</b>
            )}
          </div>
          <ol
            className="lp-table"
            aria-label={team ? "Eure Beiträge" : "Rangliste"}
          >
            {rows.map((r) => (
              <li key={r.player.name}>
                {!team && <b>{r.place}.</b>}
                <span aria-hidden="true">{icons[r.player.icon]}</span>
                <div>
                  <strong>{r.player.name}</strong>
                  <div className="lp-dots">
                    {r.history.map((v, i) => (
                      <span
                        key={i}
                        role="img"
                        aria-label={
                          "Runde " +
                          (i + 1) +
                          " · " +
                          v +
                          (v === 1 ? " Punkt" : " Punkte")
                        }
                        title={"Runde " + (i + 1)}
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
                <b>{r.score} P.</b>
              </li>
            ))}
          </ol>
          {finished ? (
            <div className="lp-buttons">
              <button
                className="cta"
                onClick={() => {
                  const rotated = {
                    ...setup,
                    seats: [...seats.slice(1), seats[0]],
                  };
                  setSetup(rotated);
                  set(deal(rotated, m.cards));
                }}
              >
                <RotateCcw />
                Revanche
              </button>
              <button onClick={() => set(undefined)}>Gruppe ändern</button>
            </div>
          ) : (
            <button className="cta" onClick={next}>
              Weiter zu Runde {round + 1}
              <ArrowRight />
            </button>
          )}
        </>
      );
    }
    if (m.step === "pass")
      return (
        <div className="lp-pass lp-banner">
          <small>
            Runde {round} von {rounds} · {pointsLabel}
          </small>
          <span className="lp-animal" aria-hidden="true">
            {icons[player.icon]}
          </span>
          <h2 data-step tabIndex={-1}>
            {player.name} ist dran
          </h2>
          <p>Gebt das Gerät an {player.name} weiter.</p>
          <b>
            {player.deck} · {team ? "Teamspiel" : "Wettkampf"}
          </b>
          <button className="cta" onClick={() => act({ type: "reveal" })}>
            Aufgabe zeigen <ArrowRight />
          </button>
        </div>
      );
    return (
      <>
        <div className="lp-strip">
          <b>
            {icons[player.icon]} {player.name}
          </b>
          <span>
            Runde {round}/{rounds}
          </span>
          <strong>
            <Star size={16} fill="currentColor" />
            {feedback
              ? "+" + (accepts(card, answer) ? points : 0) + " P."
              : pointsLabel}
          </strong>
        </div>
        <Question
          key={index}
          e={card}
          lang="de"
          help={hints}
          submit={(value) => act({ type: "answer", value })}
          reveal={feedback ? answer : undefined}
        />
        {feedback ? (
          <button className="cta" onClick={next}>
            {endOfRound
              ? round === rounds
                ? "Endstand"
                : "Zwischenstand"
              : "Gerät weitergeben"}
            <ArrowRight />
          </button>
        ) : (
          <button
            onClick={() => {
              if (
                window.confirm(
                  "Aufgabe überspringen und für 0 Punkte auflösen?",
                )
              )
                act({ type: "answer", value: "" });
            }}
          >
            Überspringen · 0 Punkte
          </button>
        )}
      </>
    );
  }
  return (
    <section
      ref={root}
      id="spielen"
      className="local-play"
      aria-label="An einem Gerät"
    >
      <div className="lp-top">
        <b>
          <Smartphone size={20} />
          An einem Gerät
        </b>
        <button aria-label="Zur Spielauswahl" onClick={exit}>
          <X />
        </button>
      </div>
      {match ? (
        play(match)
      ) : (
        <>
          <div className="lp-banner lp-welcome">
            <div>
              <small>2–6 Personen · Ohne Zeitdruck</small>
              <h2 data-step tabIndex={-1}>
                Wer spielt mit?
              </h2>
              <p>
                Wählt eure Themen und reicht das Gerät nach jeder Aufgabe
                weiter.
              </p>
            </div>
            <img src={unicorn} alt="" />
          </div>
          <div className="lp-settings">
            <div role="group" aria-label="Spielart">
              {["Wettkampf", "Team"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={team === !!i}
                  onClick={() => change({ team: !!i })}
                >
                  {i ? <Users size={18} /> : <Trophy size={18} />}
                  {label}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Runden">
              {([5, 10] as const).map((n) => (
                <button
                  key={n}
                  aria-pressed={rounds === n}
                  onClick={() => change({ rounds: n })}
                >
                  {n} Runden
                </button>
              ))}
            </div>
          </div>
          <p>
            {team
              ? "Sammelt zusammen mindestens " + teamTarget(setup) + " Punkte."
              : "Die meisten Punkte gewinnen. Bei Gleichstand teilt ihr den Platz."}{" "}
            Richtig in Runde 1 gibt einen Punkt, in Runde 2 zwei und so weiter.
            Ein Fehler gibt null.{" "}
            {rounds === 10 && "Ab Runde 6 zählt ihr wieder ab eins. "}
            {!team && "Für einen engen Vergleich wählt dasselbe Thema."}
          </p>
          <div className="lp-seats">
            {seats.map((p, i) => (
              <div key={i}>
                <button
                  className="lp-face"
                  aria-label={"Bild wechseln für Platz " + (i + 1)}
                  onClick={() => edit(i, { icon: (p.icon + 1) % icons.length })}
                >
                  {icons[p.icon]}
                </button>
                <label>
                  Rufname {i + 1}
                  <input
                    value={p.name}
                    autoComplete="off"
                    maxLength={nameLimit}
                    onChange={(ev) => edit(i, { name: ev.target.value })}
                  />
                </label>
                <label>
                  Thema {i + 1}
                  <select
                    value={p.deck}
                    onChange={(ev) =>
                      edit(i, { deck: ev.target.value as Seat["deck"] })
                    }
                  >
                    {decks.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </label>
                {seats.length > 2 && (
                  <button
                    aria-label={"Platz " + (i + 1) + " entfernen"}
                    onClick={() =>
                      change({ seats: seats.filter((_, idx) => idx !== i) })
                    }
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="lp-buttons">
            {seats.length < 6 && (
              <button
                onClick={() => {
                  const extra = Array.from({ length: 6 }, (_, i) =>
                    seat(i),
                  ).find(
                    (p) =>
                      !seats.some(
                        (s) =>
                          s.name.trim().toLowerCase() === p.name.toLowerCase(),
                      ),
                  )!;
                  change({ seats: [...seats, extra] });
                }}
              >
                <Plus size={18} />
                Person hinzufügen
              </button>
            )}
            <label>
              <input
                type="checkbox"
                checked={hints}
                onChange={(ev) => change({ hints: ev.target.checked })}
              />
              Kostenlose Tipps
            </label>
          </div>
          {error && <p role="alert">{error}</p>}
          <button
            className="cta"
            disabled={!!error}
            onClick={() => set(deal(setup))}
          >
            Partie starten <ArrowRight />
          </button>
          <p className="lp-note">
            Nur auf diesem Gerät. Beim Verlassen oder Neuladen endet die Partie.
          </p>
        </>
      )}
    </section>
  );
}
