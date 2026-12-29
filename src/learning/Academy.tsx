import { rememberStep, forgetStep, resumeIndex } from "./resume";
import { pool } from "../pool/catalogue";
import { FirstMove } from "./FirstMove";
import { Welcome } from "./Welcome";
import { Lab } from "./Lab";
import { selectedCoachStats } from "./coachXp";
import { getSetting, storeSetting, learningStats, cue, today } from "./profile";
import { CardText } from "../pool/CardText";
import { CardFeedback, useClearFeedback } from "../feedback";
import { useEffect, useState, useRef } from "react";
import {
  Lock,
  Lightbulb,
  X,
  Star,
  Flag,
  ChevronRight,
  RotateCcw,
  BookOpen,
  Gamepad2,
  Dumbbell,
  ShoppingBag,
  Trophy,
} from "lucide-react";
import unicorn from "../assets/unicorn.png";
import { Diagram } from "../board";
import { originalLook, type Card } from "../model";
import { audit, hash } from "../quality/audit";
import { correct } from "../quality/rules";
import {
  byId,
  academy,
  missions,
  pieces,
  groups,
  policy,
  position,
  type Mission,
} from "./catalogue";
import {
  local,
  passed,
  plan,
  record,
  states,
  weakness,
  progressKey,
  training,
  type Attempt,
} from "./mastery";

import { Adventure, AdventureMap } from "./Adventure";
import {
  advance,
  adventures,
  pathKey,
  clearPaths,
  readPaths,
} from "./adventures";
const valid = audit(academy, "academy", missions).ready;
type Lang = "de" | "en";
const labels: Record<string, [string, string]> = {
  locked: ["Gesperrt", "Locked"],
  available: ["Startklar", "Available"],
  complete: ["Geschafft", "Completed"],
  progress: ["In Arbeit", "In progress"],
  review: ["Wiederholen", "Review recommended"],
};
type Step = {
  c: Card;
  index: number;
  total: number;
  kind: Attempt["kind"];
  run: number;
  hinted: boolean;
};
function exercise(m: Mission, h: Attempt[], train: boolean): Step {
  return train
    ? {
        c: training(m, h),
        index: 0,
        total: 1,
        kind: "training",
        run: 0,
        hinted: false,
      }
    : plan(m, h);
}
function Lesson({
  m,
  step,
  lang,
  save,
  next,
}: {
  m: Mission;
  step: Step;
  lang: Lang;
  save: (a: Attempt) => void;
  next: () => void;
}) {
  const t = (de: string, en: string) => (lang === "de" ? de : en);
  const { c, kind, run } = step,
    b = c.front[0],
    worked = kind === "example",
    test = kind === "checkpoint";
  const [selected, select] = useState(""),
    [focus, setFocus] = useState(b.orientation === "black" ? "h1" : "a8"),
    [hints, show] = useState(step.hinted ? 1 : 0),
    [result, set] = useState<boolean | null>(null);
  const [help, offer] = useState(false),
    [retry, retrying] = useState(false);
  const reveal = worked || result !== null;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
    window.scrollTo(0, 0);
  }, []);
  const target = c.learning!.accepted[0];
  const view = reveal ? structuredClone(c.back[0]) : structuredClone(b);
  if (reveal && result === false)
    view.marks.push({
      from: selected,
      role: "incorrect",
      shape: "circle",
      stage: 4,
    });
  function answer(square: string) {
    if (reveal) return;
    const ok = correct(c, [square]);
    select(square);
    set(ok);
    cue(ok);
    save(record(c, retry ? "training" : kind, ok, retry || hints > 0, run));
  }
  function squareLabel(s: string, p: string) {
    const visualIndex =
      b.orientation === "white" ? position(s) : 63 - position(s);
    const ring = b.marks[0]?.from === s;
    const feature = pieces[p.toUpperCase()];
    return [
      b.coordinates && !(test && c.learning!.rule === "coordinate")
        ? s
        : t("Zeile ", "Row ") +
          (1 + Math.floor(visualIndex / 8)) +
          ", " +
          t("Platz ", "place ") +
          ((visualIndex % 8) + 1),
      ring ? t("Kreis", "ring") : "",
      feature ? feature[lang === "de" ? 2 : 3] : "",
      s === selected ? t("gewählt", "selected") : "",
    ].join(" ");
  }
  return (
    <div className="lesson" data-task={c.id}>
      <div className="brief">
        <small>
          {kind === "training"
            ? t("Üben", "Train")
            : worked
              ? t("Beispiel", "Example")
              : test
                ? t("Sternenprüfung", "Star challenge")
                : kind === "repeat"
                  ? t("Neuer Versuch", "Try again")
                  : t("Übung", "Practice")}{" "}
          · {step.index + 1}/{step.total}
        </small>
        <progress
          value={step.index + Number(reveal)}
          max={step.total}
          aria-label={m.title[lang]}
        />
        <h1 ref={title} tabIndex={-1}>
          <CardText text={c.question[lang]} answers={reveal ? [target] : []} />
        </h1>
        {worked && <p>{m.intro[lang]}</p>}
        <strong>
          {b.orientation === "white"
            ? t("Sicht von Weiß", "White’s view")
            : t("Sicht von Schwarz", "Black’s view")}
        </strong>
        {test && step.total - step.index === policy.size && (
          <p>
            {t(
              "4 von 5 ohne Hilfe. Bei Figuren brauchst du jede Art einmal richtig. Mit Tipp übst du und bekommst danach eine neue Runde.",
              "Get 4 of 5 without hints. For pieces, get each type right at least once. A hint makes this a practice round.",
            )}
          </p>
        )}
      </div>
      <div className="boardbox">
        <svg
          className="demo"
          viewBox={
            b.coordinates ? "-.72 -.03 8.78 8.78" : "-.06 -.06 8.12 8.12"
          }
          aria-label={t("Übungsbrett", "Practice board")}
        >
          <Diagram
            board={view}
            stage={reveal ? 4 : hints}
            palette={academy.layout.palette}
            style={{ ...originalLook, pieces: "classic" }}
            select={reveal ? undefined : answer}
            externalCoordinates={b.coordinates && !reveal}
            accessible={{ active: focus, focus: setFocus, label: squareLabel }}
            size={reveal && b.coordinates ? 8.65 : 8}
            x={reveal && b.coordinates ? -0.65 : 0}
          />
        </svg>
      </div>
      <div className="respond">
        <div aria-live="polite">
          {reveal ? (
            <div className={"explain " + (result === false ? "again" : "")}>
              <strong>
                {worked
                  ? t("So geht’s", "How it works")
                  : result
                    ? t("Richtig!", "Well done!")
                    : t("Fast! Schau noch einmal.", "Take another look.")}
              </strong>
              <p>
                <CardText text={c.explanation[lang]} answers={[target]} />
              </p>
              {c.learning!.rule === "direction" && (
                <p>
                  {squareLabel(b.marks[0].from, ".")} → {t("Ziel", "Goal")}{" "}
                  <span className="answer-token right">
                    {squareLabel(target, ".")}
                  </span>
                </p>
              )}
              {result === false && (
                <div>
                  <p>
                    Clue ·{" "}
                    {t(
                      "Du kannst es noch einmal probieren.",
                      "You can try again.",
                    )}
                  </p>
                  {c.hints.length > 0 && (
                    <button onClick={() => offer(true)}>
                      {t("Tipp von Clue", "Clue’s hint")}
                    </button>
                  )}
                  {help && <p>{c.hints[0][lang]}</p>}
                </div>
              )}
              {result === false && (
                <p>
                  {t("Deine Wahl", "Your choice")} ·{" "}
                  <span className="answer-token wrong">
                    {squareLabel(selected, ".")}
                  </span>
                </p>
              )}
              {c.learning!.rule !== "direction" && (
                <span>
                  {t("Zielfeld", "Target")}{" "}
                  <span className="answer-token right">{target}</span>
                </span>
              )}
            </div>
          ) : (
            <>
              {hints > 0 && (
                <p className="explain">
                  {c.hints[hints - 1][lang]}{" "}
                  {test &&
                    t(
                      "Diese Runde ist jetzt eine Übung.",
                      "This round is now practice.",
                    )}
                </p>
              )}
              {retry && (
                <p>
                  {t(
                    "Wiederholung nach Auflösung · zählt als Übung mit Hilfe.",
                    "Retry after reveal · counts as assisted practice.",
                  )}
                </p>
              )}
              <p>
                {t(
                  "Tippen oder Enter gibt deine Antwort sofort ab.",
                  "Tap or press Enter to submit your answer immediately.",
                )}
              </p>
            </>
          )}
        </div>
        <div className="controls">
          {reveal ? (
            <>
              {result === false && (
                <button
                  onClick={() => {
                    select("");
                    set(null);
                    retrying(true);
                    show(0);
                    offer(false);
                  }}
                >
                  {t("Noch einmal üben", "Try again")}
                </button>
              )}
              <button
                autoFocus={!worked}
                className="cta"
                onClick={() => {
                  next();
                }}
              >
                {t("Weiter", "Next")} <ChevronRight />
              </button>
            </>
          ) : (
            <>
              <button
                className="play-icon"
                aria-label={
                  t("Tipp", "Hint") + " " + hints + "/" + c.hints.length
                }
                title={t("Tipp", "Hint")}
                disabled={hints >= c.hints.length}
                onClick={() => {
                  if (!hints && test && !retry)
                    save(record(c, "hint", false, true, run));
                  show(hints + 1);
                }}
              >
                <Lightbulb />
              </button>
            </>
          )}
        </div>
        {reveal && <CardFeedback id={c.id} lang={lang} />}
      </div>
    </div>
  );
}
import { Overview } from "./Overview";
import { cardMemory } from "../pool/recall";
import { soloMemory } from "../solo";
import { Practice } from "../pool/Player";
export function Academy({
  embedded,
  train,
  mapRequest,
}: {
  embedded: boolean;
  train: boolean;
  mapRequest: number;
}) {
  const clearFeedback = useClearFeedback();
  const [single, pickSingle] = useState("");
  const [poolOpen, openPool] = useState<false | "free" | "review">(false);
  useEffect(() => {
    openPool(false);
    pickSingle("");
  }, [train, mapRequest]);
  const [lang, setLang] = useState<Lang>("de");
  const t = (de: string, en: string) => (lang === "de" ? de : en);
  const [error, warn] = useState(false),
    [history, set] = useState<Attempt[]>([]);
  const [step, show] = useState<Step>(),
    [active, start] = useState(-1),
    [serial, bump] = useState(0);
  const status = states(history);
  const completed = status.filter((s) => s.unlocked && s.complete).length;
  const [bonus, setBonus] = useState<
    Awaited<ReturnType<typeof selectedCoachStats>>
  >({ xp: 0, reports: undefined });
  useEffect(() => {
    let seq = 0;
    const refresh = async () => {
      const request = ++seq;
      const value = await selectedCoachStats();
      if (request === seq) setBonus(value);
    };
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      seq++;
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const base = learningStats(history, status);
  const xp = base.xp + bonus.xp;
  const stats = { ...base, xp };
  const [sound, toggle] = useState(getSetting("sound") === "on");
  const [quiet, reduce] = useState(getSetting("quiet") === "on");
  const [day, changeDay] = useState(today);
  const [skipped, hide] = useState(getSetting("skip"));
  const [answered, setAnswered] = useState(getSetting("dailyAnswered"));
  const skip = skipped === day || answered === day;
  useEffect(() => {
    const refresh = () => changeDay(today());
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const [path, choosePath] = useState(-1);
  const log = !train && completed === missions.length ? readPaths() : [];
  const paths = log.length ? adventures.map((p) => advance(p, log)) : [];
  const next =
    !train && completed === missions.length
      ? paths.length
        ? paths.findIndex((p) => !p.complete)
        : 0
      : -1;
  const [lab, openLab] = useState(false);
  const [quick, quickSet] = useState(false);
  const [launch] = useState(() => location.hash === "#learn/start");
  const [loaded, ready] = useState(false);
  const started = useRef(false);
  const resume = resumeIndex(history);
  useEffect(() => {
    if (
      loaded &&
      !error &&
      active >= 0 &&
      step &&
      step.kind !== "training" &&
      !quick &&
      !train
    ) {
      const planned = plan(missions[active], history);
      if (!status[active].complete) rememberStep(active, planned);
      else forgetStep();
    }
  }, [active, step, history, loaded, error, train, quick]);
  function continuePath() {
    if (train) begin(resume ?? stats.next, true);
    else if (next >= 0) choosePath(next);
    else if (resume !== undefined) begin(resume, false);
    else if (completed === missions.length) begin(0, true);
    else begin(stats.next, false);
  }
  useEffect(() => {
    if (train && loaded && !step && !poolOpen && !lab)
      (document.querySelector(".studio-play")?.shadowRoot ?? document)
        .querySelector(".training-grid")
        ?.scrollIntoView();
  }, [train, loaded]);

  useEffect(() => {
    if (launch && loaded && valid && !train && !started.current) {
      started.current = true;
      window.history.replaceState(window.history.state, "", "#learn");
      continuePath();
    }
  }, [launch, loaded, train]);
  const badge = [
    t("Pfadfinder", "Explorer"),
    t("Feldprofi", "Square scout"),
    t("Perspektivwechsel", "Perspective pro"),
    t("Kronenkenner", "Crown spotter"),
    t("Figurenprofi", "Piece expert"),
  ];
  const daily = useRef("");
  function skipDaily() {
    storeSetting("skip", day);
    hide(day);
  }
  function playDaily() {
    const choices = missions[stats.next].items.filter(
      (id) => byId.get(id)?.learning?.activity === "practice",
    );
    daily.current = day;
    extra(
      choices[
        day.split("-").reduce((v, n) => v * 31 + Number(n), 0) % choices.length
      ],
    );
  }
  function map() {
    daily.current = "";
    openPool(false);
    choosePath(-1);
    show(undefined);
    quickSet(false);
    openLab(false);
    start(-1);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    try {
      set(local.read());
      ready(true);
      const sync = (e: StorageEvent) => {
        if (e.key === "clue.skip" || e.key === null) hide(getSetting("skip"));
        if (e.key === "clue.dailyAnswered" || e.key === null)
          setAnswered(getSetting("dailyAnswered"));
        if (e.key === pathKey) {
          map();
          bump((x) => x + 1);
          return;
        }
        if (e.key === progressKey || e.key === null) {
          try {
            set(local.read());
            map();
          } catch {
            warn(true);
          }
        }
      };
      window.addEventListener("storage", sync);
      return () => window.removeEventListener("storage", sync);
    } catch {
      warn(true);
      ready(true);
    }
  }, []);
  useEffect(() => {
    if (train && targetTraining.current >= 0) {
      begin(targetTraining.current, true);
      targetTraining.current = -1;
    } else map();
  }, [train, mapRequest]);
  function save(a: Attempt) {
    const h = [...history, a];
    set(h);
    if (!error)
      try {
        const current = local.read();
        if (hash(current) !== hash(history)) {
          set(current);
          map();
          return;
        }
        local.save(h);
        if (daily.current === day && a.kind === "training") {
          storeSetting("dailyAnswered", day);
          setAnswered(day);
          daily.current = "";
        }
        window.postMessage("chessclue:xp", location.origin);
      } catch {
        warn(true);
      }
  }
  function extra(id: string) {
    const c = byId.get(id);
    const i = missions.findIndex((m) => m.items.includes(id));
    if (!c || !status[i]?.unlocked) return;
    quickSet(true);
    start(i);
    bump((n) => n + 1);
    show({ c, index: 0, total: 1, kind: "training", run: 0, hinted: false });
    window.scrollTo(0, 0);
  }
  function begin(i: number, practice = train) {
    quickSet(false);
    if (!status[i].unlocked) return;
    start(i);
    bump((n) => n + 1);
    show(exercise(missions[i], history, practice));
    window.scrollTo(0, 0);
  }
  const info = status[active];
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const targetTraining = useRef(-1);
  useEffect(() => {
    if (active >= 0 && !step) resultTitle.current?.focus();
  }, [active, step]);
  const answers = history.filter(
    (a) =>
      a.kind === "checkpoint" &&
      a.objective === missions[active]?.id &&
      a.run === info?.run - 1,
  );
  const unaided = answers.filter((a) => a.correct && !a.hinted);
  const missing = missions[active]?.skills.filter(
    (key) =>
      !unaided.some((a) => byId.get(a.id)?.learning?.cue.toUpperCase() === key),
  );
  const success = info && passed(missions[active], history, info.run - 1);
  const weak = (m: Mission) => !!weakness(m, history);
  return (
    <div className={"academy" + (quiet ? " still" : "")} lang={lang}>
      <header>
        <a className="logo" href="#start">
          <img src={unicorn} alt="" />
          <span>Chess</span>Clue
        </a>
        <span className="beta-badge">Beta</span>
        <nav>
          <a href="#learn" aria-current="page" onClick={map}>
            <BookOpen />
            {t("Lernen", "Learn")}
          </a>
          <a href={embedded ? "#analysepartie" : "../#analysepartie"}>
            {t("Analysepartie", "Analysis game")}
          </a>
          <a href="#spielen">
            <Gamepad2 />
            {t("Mehrspieler", "Multiplayer")}
          </a>
        </nav>
        <strong className="learning-xp">
          <Star size={16} fill="#ffcc58" aria-hidden="true" />
          {xp} XP
        </strong>
        <select
          aria-label="Sprache / Language"
          value={lang}
          onChange={(e) => setLang(e.target.value as Lang)}
        >
          <option value="de">DE</option>
          <option value="en">EN</option>
        </select>
      </header>
      <main>
        <div className="clueprefs">
          {import.meta.env.VITE_COMMERCE_API &&
            import.meta.env.VITE_OIDC_AUTHORITY &&
            import.meta.env.VITE_OIDC_CLIENT && (
              <a href={embedded ? "./account/" : "../account/"}>
                {t("Lernkonto", "Learning account")}
              </a>
            )}
          <button
            aria-pressed={sound}
            onClick={() => {
              storeSetting("sound", sound ? "off" : "on");
              toggle(!sound);
              if (!sound) cue(true);
            }}
          >
            {t("Ton", "Sound")} · {sound ? t("an", "on") : t("aus", "off")}
          </button>
          <button
            aria-pressed={quiet}
            onClick={() => {
              storeSetting("quiet", quiet ? "off" : "on");
              reduce(!quiet);
            }}
          >
            {t("Bewegung reduzieren", "Reduce motion")}
          </button>
        </div>
        {error && (
          <p role="alert">
            {t(
              "Speichern nicht möglich. Fortschritt gilt nur für diese Sitzung.",
              "Cannot save. Progress lasts only for this session.",
            )}
          </p>
        )}
        {!valid ? (
          <p role="alert">
            {t("Inhalte werden geprüft.", "Lessons under review.")}
          </p>
        ) : lab ? (
          <>
            <button onClick={() => openLab(false)}>
              {t("Zurück zur Übersicht", "Back to overview")}
            </button>
            <Lab lang={lang} />
          </>
        ) : path >= 0 ? (
          <Adventure index={path} lang={lang} close={map} />
        ) : poolOpen ? (
          <Practice
            training
            initial={pool.find((e) => e.card.id === single)}
            review={poolOpen === "review"}
            lang={lang}
            close={() => {
              openPool(false);
              pickSingle("");
            }}
          />
        ) : active < 0 ? (
          <>
            {!train ? (
              <Welcome
                reports={bonus.reports}
                daily={skip ? undefined : playDaily}
                skipDaily={skipDaily}
                history={history}
                stats={stats}
                next={next}
                pathStep={paths[next]?.step ?? 0}
                resume={resume}
                proceed={continuePath}
                lang={lang}
                begin={begin}
                choosePath={choosePath}
                embedded={embedded}
                quiz={() => {
                  pickSingle("");
                  openPool("free");
                  window.scrollTo(0, 0);
                }}
              />
            ) : (
              <section className="sky training-sky">
                <div>
                  <small>ChessClue Academy · Beta</small>
                  <h1>{t("Dein Trainingsplatz", "Your training ground")}</h1>
                  <p>
                    {t(
                      "Fehler kommen früher wieder. Sichere Karten siehst du seltener.",
                      "Missed cards come back sooner. Correct cards appear less often.",
                    )}
                  </p>
                  <div className="stats">
                    <Star fill="#ffca59" />
                    {completed} / {missions.length} {t("Sterne", "stars")} ·{" "}
                    {xp} XP
                  </div>
                  <progress
                    max={missions.length}
                    value={completed}
                    aria-label={t("Fortschritt", "Progress")}
                  />
                </div>
                <img src={unicorn} alt="" />
              </section>
            )}
            <section className="cluepanel">
              <div>
                <h2>{t("Training", "Practice")}</h2>
                {embedded && !train && <FirstMove key={String(quiet)} />}
                <div className="controls">
                  {train && (
                    <button className="cta" onClick={continuePath}>
                      {t("Jetzt trainieren", "Start training")}
                    </button>
                  )}
                  {stats.retry && (
                    <button onClick={() => extra(stats.retry!)}>
                      {t("Noch einmal trainieren", "Practise again")}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      openLab(true);
                      window.scrollTo(0, 0);
                    }}
                  >
                    {t("Matt & Diagramme", "Mate & diagrams")}
                  </button>
                </div>
              </div>
              <div>
                <strong>{t("Dein Fortschritt", "Your progress")}</strong>
                <p>
                  {stats.independent} {t("selbstständig", "independent")} ·{" "}
                  {stats.assisted} {t("mit Hilfe", "assisted")}
                </p>
                <p>
                  {t(
                    "Spielpunkte · letztes Solospiel",
                    "Game points · last solo game",
                  )}{" "}
                  {getSetting("soloScore") || "–"}
                </p>
                {train && !skip && (
                  <div className="controls">
                    <button onClick={playDaily}>
                      {t("Tagesaufgabe", "Daily puzzle")}
                    </button>
                    <button onClick={skipDaily}>
                      {t("Heute überspringen", "Skip today")}
                    </button>
                  </div>
                )}
              </div>
            </section>
            <h2>{t("Freies Üben", "Free practice")}</h2>
            <Overview
              lang={lang}
              embedded={embedded}
              open={(review) => {
                pickSingle("");
                openPool(review ? "review" : "free");
                window.scrollTo(0, 0);
              }}
            />
            <details className="exercise-index">
              <summary>
                {t("Einzelaufgabe wählen", "Choose an exercise")} ·{" "}
                {pool.length}
              </summary>
              <select
                aria-label={t("Einzelaufgabe", "Single exercise")}
                value={single}
                onChange={(e) => pickSingle(e.target.value)}
              >
                <option value="">{t("Aufgabe wählen", "Choose")}</option>
                {pool.map((e, i) => (
                  <option key={e.card.id} value={e.card.id}>
                    {i + 1} · {e.card.question[lang].slice(0, 55)}
                  </option>
                ))}
              </select>
              <button
                disabled={!single}
                onClick={() => {
                  openPool("free");
                  window.scrollTo(0, 0);
                }}
              >
                {t("Einzelaufgabe starten", "Start exercise")}
              </button>
            </details>

            {!train && (
              <>
                {" "}
                <div className="destinations">
                  <a href="#spielen">
                    <Gamepad2 /> {t("Mehrspieler", "Multiplayer")}
                  </a>
                  <a href="#regeln">
                    <BookOpen /> {t("Regeln", "Rules")}
                  </a>
                  <a href="#kaufen">
                    <ShoppingBag /> Shop
                  </a>
                </div>
                {embedded && (
                  <details className="suite-admin">
                    <summary>Management &amp; Admin</summary>
                    <div className="destinations">
                      <a href="#studio">Card Studio</a>
                      <a href="#verkaufsplan">
                        {t("Erster Verkauf", "First sale")}
                      </a>
                      <a href="#modern">{t("Kartendesign", "Card design")}</a>
                    </div>
                  </details>
                )}
              </>
            )}
            <h2>{t("Alle Missionen", "All missions")}</h2>
            <div className="islands">
              {groups.map(([module, de, en], i) => {
                const entries = missions
                  .map((m, j) => ({ m, j }))
                  .filter(
                    ({ m, j }) =>
                      m.group === i && (!train || status[j].unlocked),
                  );
                if (!entries.length) return null;
                return (
                  <section className="island" key={de}>
                    <small>
                      {module} · {t("Kapitel", "Chapter")} {i + 1}
                    </small>
                    <h2>{t(de, en)}</h2>
                    {entries.map(({ m, j }) => {
                      const s = status[j],
                        position =
                          s.unlocked && !s.complete && !train
                            ? plan(m, history)
                            : null,
                        Icon = !s.unlocked
                          ? Lock
                          : s.complete
                            ? Star
                            : s.stage === "review"
                              ? RotateCcw
                              : Flag;
                      return (
                        <button
                          key={m.id}
                          data-mission={m.id}
                          data-state={s.stage}
                          disabled={!s.unlocked}
                          onClick={() => begin(j)}
                        >
                          <span>
                            <Icon />
                          </span>
                          <div>
                            {m.title[lang]}
                            <small>
                              {train
                                ? weak(m)
                                  ? t("Empfohlen", "Recommended")
                                  : t("Frei üben", "Free practice")
                                : t(...labels[s.stage])}
                              {!s.unlocked &&
                                " · " +
                                  t("Nach ", "After ") +
                                  missions[j - 1].title[lang]}
                              {position &&
                                " · " +
                                  (position.index + 1) +
                                  "/" +
                                  position.total}
                              {s.complete && s.unlocked && " · ★ " + badge[j]}
                            </small>
                          </div>
                          {s.unlocked && <ChevronRight />}
                        </button>
                      );
                    })}
                  </section>
                );
              })}
            </div>
            <p className="beta-note">
              {t(
                "Die Academy ist in der Beta. Die Freigabe durch eine Schachtrainerin oder einen Schachtrainer steht noch aus.",
                "The Academy is in beta. Approval by a human chess coach is pending.",
              )}
            </p>
            {!train && (
              <AdventureMap
                ready={completed === missions.length}
                lang={lang}
                open={(i) => {
                  choosePath(i);
                  window.scrollTo(0, 0);
                }}
              />
            )}
            <p>
              {!error &&
                t(
                  "Dein Fortschritt bleibt in diesem Browser. Für jedes neue Feldrätsel und jede neue Coach-Aufgabe ohne Hilfe gibt es 5 XP. Es zählt das gewählte Coach-Profil. Sterne gibt es nur für bestandene Prüfungen.",
                  "Progress stays in this browser. Each new task solved unaided earns 5 XP, including challenges from the selected coach profile. Pass a checkpoint for a star.",
                )}
            </p>
            {
              <button
                onClick={() => {
                  if (
                    confirm(
                      t(
                        "Ergebnisse für freies Üben, Entdeckerrunden und Einzelspiel in diesem Browser löschen?",
                        "Clear free practice, discovery and solo results in this browser?",
                      ),
                    )
                  ) {
                    cardMemory.clear();
                    soloMemory.clear();
                    storeSetting("soloScore", "");
                    bump((x) => x + 1);
                  }
                }}
              >
                {t("Kartenverlauf löschen", "Clear card history")}
              </button>
            }
            <button
              onClick={() => {
                if (
                  confirm(
                    t(
                      "Academy-Fortschritt und die Rückmeldungen zu Academy-Aufgaben in diesem Tab löschen?",
                      "Clear Academy progress and feedback on Academy tasks in this tab?",
                    ),
                  )
                )
                  try {
                    local.clear();
                    storeSetting("dailyAnswered", "");
                    setAnswered("");
                    window.postMessage("chessclue:xp", location.origin);
                    forgetStep();
                    clearPaths();
                    clearFeedback(academy);
                    set([]);
                    warn(false);
                  } catch {
                    warn(true);
                  }
              }}
            >
              {t("Fortschritt zurücksetzen", "Reset progress")}
            </button>
          </>
        ) : (
          <>
            <button
              className="play-icon lesson-exit"
              onClick={map}
              aria-label={t("Beenden und zur Übersicht", "Exit to overview")}
              title={t("Zur Übersicht", "Overview")}
            >
              <X />
            </button>
            {step ? (
              <Lesson
                key={serial}
                m={missions[active]}
                step={step}
                lang={lang}
                save={save}
                next={() => {
                  if (quick) {
                    map();
                    return;
                  }
                  if (step.index === step.total - 1) {
                    show(undefined);
                    window.scrollTo(0, 0);
                  } else if (step.kind === "example") {
                    const a = record(step.c, "example", false, false, step.run);
                    save(a);
                    show(exercise(missions[active], [...history, a], false));
                    bump((n) => n + 1);
                  } else begin(active, false);
                }}
              />
            ) : (
              <section className="celebrate">
                <img src={unicorn} alt="" />
                <h1 ref={resultTitle} tabIndex={-1}>
                  {train
                    ? t("Gut geübt!", "Nice practice!")
                    : success
                      ? "★ " + badge[active]
                      : t("Noch eine Runde", "Another round")}
                </h1>
                {!train && (
                  <p>
                    {unaided.length}/{policy.size}{" "}
                    {t("ohne Hilfe richtig.", "correct without hints.")}{" "}
                    {answers.some((a) => a.hinted) &&
                      t(
                        "Mit Tipp zählt diese Runde als Übung.",
                        "With hints this round counts as practice.",
                      )}{" "}
                    {!!missing?.length &&
                      t("Übe noch: ", "Practise: ") +
                        missing
                          .map((s) => pieces[s][lang === "de" ? 0 : 1])
                          .join(", ")}
                  </p>
                )}
                <p>
                  {!train && !success
                    ? t(
                        "Probiere es mit neuen Feldern noch einmal ohne Hilfe. Wiederhole vorher die Übungen.",
                        "Try fresh squares without help after revisiting the examples.",
                      )
                    : t(
                        "Jede Übung bringt dich weiter.",
                        "Every task helps you grow.",
                      )}{" "}
                  · {xp} XP
                </p>
                <div className="controls">
                  {!train && success && active + 1 < missions.length && (
                    <button className="cta" onClick={() => begin(active + 1)}>
                      {t("Nächste Mission", "Next mission")}
                    </button>
                  )}
                  {!train && !success && (
                    <button
                      className="cta"
                      onClick={() => {
                        targetTraining.current = active;
                        location.hash = "train";
                      }}
                    >
                      {t("Gezielt üben", "Targeted practice")}
                    </button>
                  )}
                  <button onClick={() => begin(active)}>
                    {train
                      ? t("Weiter üben", "Keep practising")
                      : t("Wiederholen", "Replay")}
                  </button>
                  <button onClick={map}>{t("Zur Karte", "Mission map")}</button>
                </div>
              </section>
            )}
          </>
        )}
      </main>
      <footer>
        <a href="#regeln">{t("Spielregeln", "Rules (DE)")}</a>
        <a href="#start">{t("Kartenspiel", "Card game (DE)")}</a>
      </footer>
    </div>
  );
}
