import analysisBoard from "../assets/analysis-board.svg";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Bot,
  Check,
  Lock,
  MapPinned,
  Shapes,
  Puzzle,
  UserRound,
  Star,
  Flag,
  Trophy,
} from "lucide-react";
import unicorn from "../assets/unicorn.png";
import { groups, missions } from "./catalogue";
import { adventures } from "./adventures";
import { type Attempt, plan } from "./mastery";
import { getSetting, storeSetting, learningStats } from "./profile";
import type { Lang } from "../pool/catalogue";

export function Welcome({
  lang,
  embedded,
  history,
  stats,
  next,
  pathStep,
  resume,
  proceed,
  begin,
  quiz,
  choosePath,
  reports,
  daily,
  skipDaily,
}: {
  lang: Lang;
  embedded: boolean;
  history: Attempt[];
  stats: ReturnType<typeof learningStats>;
  next: number;
  pathStep: number;
  resume?: number;
  proceed: () => void;
  begin: (index: number) => void;
  quiz: () => void;
  choosePath: (index: number) => void;
  reports?: number;
  daily?: () => void;
  skipDaily: () => void;
}) {
  const [name, set] = useState(() => getSetting("nickname"));
  const t = (de: string, en: string) => (lang === "de" ? de : en);
  const first = missions[resume ?? stats.next];
  const finished = stats.done === missions.length && next < 0;
  const current = finished ? groups.length : next >= 0 ? next + 2 : first.group;
  const stage = finished
    ? { index: 0, total: 0 }
    : next >= 0
      ? { index: pathStep, total: adventures[next].tasks.length }
      : plan(first, history);
  const title = finished
    ? t("Alle Abenteuer geschafft!", "All adventures complete!")
    : next >= 0
      ? t(groups[current][1], groups[current][2])
      : first.title[lang];
  const progress = finished
    ? t(
        "Wähle ein Abenteuer zum Wiederholen.",
        "Choose an adventure to replay.",
      )
    : t("Aufgabe ", "Task ") + (stage.index + 1) + " / " + stage.total;
  const fresh = resume === undefined && !history.length && current === 0;
  function enter(i: number) {
    if (i > current) return;
    if (i === current) proceed();
    else if (i >= 2) choosePath(i - 2);
    else begin(missions.findIndex((m) => m.group === i));
    window.scrollTo(0, 0);
  }
  return (
    <div className="learning-home suite-start">
      <section className="sky trail-hero welcome">
        <div className="trail-intro">
          <small>ChessClue Academy · Beta</small>
          <h1>{t("Dein Lernpfad", "Your learning path")}</h1>
          <p>
            {name && t("Hallo, ", "Hello, ")}
            {name && name + "! "}
            {finished
              ? title
              : fresh
                ? t(
                    "Bereit für dein erstes Abenteuer?",
                    "Ready for your first adventure?",
                  )
                : t(
                    "Möchtest du hier weitermachen?",
                    "Continue where you left off?",
                  )}
          </p>
          <div className="trail-score">
            <Flag aria-hidden="true" size={16} />
            {current} / 9 {t("geschafft", "complete")}
            <Star aria-hidden="true" size={16} fill="currentColor" />
            {stats.xp} XP
          </div>
        </div>
        <svg
          className="trail-land"
          aria-hidden="true"
          viewBox="0 0 640 220"
          preserveAspectRatio="xMaxYMax slice"
        >
          <circle cx="479" cy="111" r="95" fill="#ffe5ab" />
          <path
            fill="#9678e1"
            d="M0 220L144 170L230 193L351 80L430 157L514 112L640 169V220Z"
          />
          <path
            fill="#eee7ff"
            d="M301 127L351 80L391 119L355 106L342 121L331 114Z"
          />
          <path
            fill="#6643b4"
            d="M0 220Q136 190 259 200T457 165T640 177V220Z"
          />
          <path
            fill="#392176"
            d="M0 220Q250 204 354 183T570 189L640 146V220Z"
          />
          <path
            fill="#352063"
            d="M545 182V85h-6V67h9v8h8v-8h9v8h8v-8h9v18h-6v26h18V94h-6V78h8v6h7v-6h8v6h7v-6h8v16h-5v84Z"
          />
          <path
            fill="#ffdb85"
            d="M556 96h7v12h-7zm46 14h6v10h-6zM560 65V34l28 8-24 9v14Z"
          />
          <path
            fill="#fff3cd"
            d="M242 43l3 9 9 3-9 3-3 9-3-9-9-3 9-3zm84-30 2 6 6 2-6 2-2 6-2-6-6-2 6-2zm281 23 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
          />
        </svg>
        <img className="clue-badge" src={unicorn} alt="" />
      </section>
      <h2 className="due-title">{t("Fällige Aufgaben", "Due tasks")}</h2>
      <div className="trail-actions due-list">
        <div className="clueWelcome">
          <button className="trail-go" onClick={() => enter(current)}>
            <MapPinned />
            <span>
              <b>
                {finished
                  ? t("Lernpfad wiederholen", "Replay trail")
                  : fresh
                    ? t("Lernpfad starten", "Start learning")
                    : t("Lernpfad fortsetzen", "Continue learning")}
              </b>
              <span>{finished ? t("Abenteuer 1", "Adventure 1") : title}</span>
              <em>{progress}</em>
              <progress
                max={groups.length}
                value={current}
                aria-label={t("Abenteuerpfad", "Adventure path")}
              />
              <em>
                {current} / {groups.length} {t("Abenteuer", "adventures")}
              </em>
            </span>
            <ArrowRight />
          </button>
        </div>
        {daily && (
          <div className="day-card">
            <button onClick={daily}>
              <CalendarDays />
              <span>
                <b>{t("Tagesaufgabe", "Daily puzzle")}</b>
                <span>
                  {t(
                    "Eine kurze Übung aus deiner Mission.",
                    "One quick puzzle from your mission.",
                  )}
                </span>
              </span>
              <ArrowRight />
            </button>
            <button onClick={skipDaily}>
              {t("Heute überspringen", "Skip today")}
            </button>
          </div>
        )}
        {reports === 0 && (
          <a
            className="analysis-invite"
            href={embedded ? "#analysepartie" : "../#analysepartie"}
          >
            <img src={analysisBoard} alt="" />
            <span>
              <b>{t("Analysepartie", "Analysis game")}</b>
              <span>
                {t(
                  "Spiele mindestens 10 eigene Züge. Du entscheidest, wann Clue die Partie auswertet.",
                  "Play at least 10 moves, then choose when to review your game.",
                )}
              </span>
            </span>
            <ArrowRight />
          </a>
        )}
      </div>
      <div className="trail-actions learning-rounds">
        <a href={embedded ? "#coach" : "../#coach"}>
          <Bot />
          <span>
            <b>{t("KI-Coach starten", "Start AI coach")}</b>
            <span>
              {t(
                "Übe Taktik, Eröffnung und Matt. Sammle XP ohne Hilfe.",
                "Practise tactics, openings and mates. Earn XP without hints.",
              )}
            </span>
          </span>
          <ArrowRight />
        </a>
        <button onClick={quiz}>
          <Shapes />
          <span>
            <b>{t("Freies Quiz", "Free quiz")}</b>
            <span>
              {t(
                "Wähle ein Thema und löse 5 oder 10 Karten.",
                "Choose a topic and solve 5 or 10 cards.",
              )}
            </span>
          </span>
          <ArrowRight />
        </button>
        {reports !== undefined && reports > 0 && (
          <a href={embedded ? "#coach/berichte" : "../#coach/berichte"}>
            <img src={analysisBoard} alt="" width="50" />
            <span>
              <b>{t("Meine Berichte", "My reports")}</b>
              <span>
                {t("Gespeicherte Partien", "Saved games")} · {reports}
              </span>
            </span>
            <ArrowRight />
          </a>
        )}
        <a href="#learn/entdeckerrunde">
          <Puzzle />
          <span>
            <b>{t("Entdeckerrunde", "Discovery round")}</b>
            <span>
              {t(
                "Wähle ein Thema und sammle Punkte mit 5 oder 10 Aufgaben.",
                "Pick a topic and score points on 5 or 10 puzzles.",
              )}
            </span>
          </span>
          <ArrowRight />
        </a>
        <a href="#learn/einzelspieler">
          <UserRound />
          <span>
            <b>{t("Einzelspieler", "Single player")}</b>
            <span>
              {t(
                "Löse fünf Brettaufgaben. Jede Runde ist einen Punkt mehr wert.",
                "Solve five board puzzles. Each round is worth one more point.",
              )}
            </span>
          </span>
          <ArrowRight />
        </a>
      </div>
      <section
        className="trail-map"
        aria-label={t("Abenteuerkarte", "Adventure map")}
      >
        <div className="trail-heading">
          <h2>{t("Deine Abenteuer", "Your adventures")}</h2>
          <span>
            {finished
              ? t("Alle abgeschlossen", "All complete")
              : t("Du bist bei ", "You are at ") + (current + 1) + " / 9"}
          </span>
        </div>
        <ol>
          {groups.map(([, de, en], i) => {
            const locked = i > current,
              done = i < current;
            const label = done
              ? t("Geschafft", "Complete")
              : t("Gesperrt", "Locked");
            return (
              <li
                key={de}
                className={done ? "done" : locked ? "locked" : "here"}
              >
                <button
                  disabled={locked}
                  aria-current={i === current ? "step" : undefined}
                  aria-label={
                    i === current
                      ? undefined
                      : i + 1 + ". " + t(de, en) + " · " + label
                  }
                  onClick={() => enter(i)}
                >
                  <span>
                    {done ? (
                      <Check size={20} />
                    ) : locked ? (
                      <Lock size={15} />
                    ) : i === 8 ? (
                      <Trophy size={18} />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <b>{t(de, en)}</b>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <details className="trail-name">
        <summary>
          {t("Spitzname auf diesem Gerät", "Nickname on this device")}
        </summary>
        <input
          aria-label={t("Spitzname", "Nickname")}
          maxLength={24}
          value={name}
          onChange={(e) => {
            set(e.target.value);
            storeSetting("nickname", e.target.value);
          }}
        />
      </details>
    </div>
  );
}
