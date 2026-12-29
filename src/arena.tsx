import { storeSetting } from "./learning/profile";
import { CardText } from "./pool/CardText";
import { soloMemory, soloSeed, soloId } from "./solo";
import { LocalPlay } from "./local/LocalPlay";
import { Practice } from "./pool/Player";
import { CardFeedback } from "./feedback";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  Smartphone,
  UserRound,
  Users,
  Copy,
  ArrowRight,
  Lightbulb,
  X,
  Puzzle,
} from "lucide-react";
import { empty, originalLook, type Appearance, pieceStyles } from "./model";
import { lesson, score, invite, challenge, rounds } from "./match";
import { connect } from "./live";
import { Online, roomPrivacy } from "./online/Online";
import { PlayBoard } from "./PlayBoard";
const colors = empty().layout.palette;
const palette = { ...colors, solution: colors.correct };
function share(hash: string) {
  return location.href.split("#")[0] + hash;
}
function LinkBox({ url }: { url: string }) {
  const [msg, note] = useState("Link kopieren");
  return (
    <div className="controls">
      <input
        aria-label="Einladungslink"
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
      />
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            note("Kopiert");
          } catch {
            note("Link markieren und kopieren");
          }
        }}
      >
        <Copy size={17} />
        {msg}
      </button>
    </div>
  );
}
type Mode =
  | "discovery"
  | "menu"
  | "room"
  | "solo"
  | "challenge"
  | "waiting"
  | "live"
  | "finished"
  | "failed";
const randomSeed = () => crypto.getRandomValues(new Uint8Array(1))[0] % 32;

export function Arena({ welcome }: { welcome: ReactNode }) {
  const [hash, setHash] = useState(location.hash),
    [mode, change] = useState<Mode>(() =>
      hash === "#learn/entdeckerrunde" ? "discovery" :
      hash === "#learn/einzelspieler" ? "solo" : "menu",
    ),
    [seed, deal] = useState(() => mode === "solo" ? soloSeed(randomSeed()) : 0),
    [index, next] = useState(0),
    [answers, setAnswers] = useState<string[]>([]),
    [other, remote] = useState<string[]>([]),
    [picked, pick] = useState(""),
    [hint, show] = useState(false),
    [roomMissing, setRoomMissing] = useState(false),
    [lost, disconnect] = useState(false),
    [pieces, style] = useState<Appearance["pieces"]>("pals");
  const link = useRef<ReturnType<typeof connect> | null>(null);
  const rival = challenge(hash),
    guest = invite(hash);
  useEffect(() => {
    function sync() {
      if (
        !location.hash ||
        location.hash === "#start" ||
        location.hash === "#spielen" ||
        location.hash.startsWith("#spielen/")
      ) {
        link.current?.close();
        change("menu");
        setHash(location.hash);
        window.scrollTo(0, 0);
      }
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      link.current?.close();
    };
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index, mode, hash]);
  function reset() {
    link.current?.close();
    link.current = null;
    next(0);
    setAnswers([]);
    remote([]);
    pick("");
    show(false);
    disconnect(false);
  }
  const fromLearning = hash === "#learn/entdeckerrunde" || hash === "#learn/einzelspieler";
  function exit() {
    if (fromLearning) {
      location.replace("#learn");
      return;
    }
    reset();
    change("menu");
    setHash("#spielen");
    history.replaceState(null, "", "#spielen");
  }
  function start(live: boolean, compare = false) {
    reset();
    const number =
      compare && rival
        ? rival.seed
        : randomSeed();
    deal(live || compare ? number : soloSeed(number));
    if (!live) {
      change(compare ? "challenge" : "solo");
      return;
    }
    if (!guest) {
      change("room");
      return;
    }
    // Existing live links still connect to hosts running the old duel client.
    change("waiting");
    link.current = connect(
      guest,
      false,
      number,
      () => {},
      (message) => {
        if (message.type === "start") {
          deal(message.seed);
          change("live");
        } else if (message.type === "answer")
          remote((old) => [...old, message.square]);
        else disconnect(true);
      },
      (missing) => {
        setRoomMissing(missing);
        disconnect(true);
        change((old) => (old === "waiting" ? "failed" : old));
      },
    );
  }
  if (hash === "#spielen/lokal") return <LocalPlay close={exit} />;
  if (mode === "room" || hash.startsWith("#spielen/raum"))
    return (
      <section id="spielen" className="arena">
        <Online
          key={hash}
          direct={mode === "room"}
          initial={hash.split("/")[2] || ""}
          exit={exit}
        />
      </section>
    );
  const t = lesson(seed, index),
    mine = answers[index],
    theirs = other[index],
    live = mode === "live",
    done = !!mine && (!live || !!theirs);
  const board = {
    ...t.board,
    marks: done
      ? t.marks
      : picked
        ? [
            {
              from: picked,
              shape: "square" as const,
              role: "focus" as const,
              stage: 0,
            },
          ]
        : [],
  };
  const total = score(seed, answers),
    against =
      other.length === rounds
        ? score(seed, other)
        : mode === "finished" && rival?.seed === seed
          ? rival.points
          : undefined;
  const playing = mode === "solo" || mode === "challenge" || live;
  if (mode === "discovery")
    return (
      <section id="spielen" className="arena">
        <Practice lang="de" close={exit} />
      </section>
    );
  const url = share(
    "#spielen/v1/" +
      seed +
      "/" +
      answers.map((a, i) => Number(a === lesson(seed, i).target)).join(""),
  );
  return (
    <>
      {mode === "menu" && !guest && !rival && welcome}
      <section
        id="spielen"
        className={"arena " + (playing ? "active-match" : mode)}
      >
        {mode === "menu" && (
          <>
            <h2>
              {guest
                ? "Zum Live-Duell eingeladen"
                : rival
                  ? "Du wurdest herausgefordert!"
                  : "Wie möchtest du spielen?"}
            </h2>
            <p>
              Wähle die Entdeckerrunde für neue Aufgaben oder spiele das
              klassische Einzelspiel.
            </p>
            <div className="controls">
              {rival && (
                <button className="cta" onClick={() => start(false, true)}>
                  Herausforderung annehmen
                </button>
              )}
              {!guest && !rival && (
                <button className="cta" onClick={() => start(false)}>
                  <UserRound />
                  Einzelspieler
                </button>
              )}
              {!guest && !rival && (
                <button className="cta" onClick={() => change("discovery")}>
                  <Puzzle />
                  Entdeckerrunde
                </button>
              )}
              {!guest && !rival && (
                <button
                  className="cta"
                  onClick={() => {
                    location.hash = "spielen/lokal";
                  }}
                >
                  <Smartphone />
                  An einem Gerät
                </button>
              )}
              {!rival && !guest && (
                <button
                  className="cta"
                  onClick={() => {
                    location.hash = "spielen/raum";
                  }}
                >
                  <Users />
                  Online spielen
                </button>
              )}
              {!rival && (
                <button
                  className={guest ? "cta" : ""}
                  onClick={() => start(true)}
                >
                  <Users />
                  {guest ? "Duell beitreten" : "Online-Duell erstellen"}
                </button>
              )}
              {!guest && !rival && (
                <a className="practice-link" href="#probieren">
                  <Puzzle /> Probekarten
                </a>
              )}
              {(guest || rival) && (
                <button onClick={exit}>Andere Spielmodi</button>
              )}
            </div>
            <p className="fine">
              {guest
                ? "Im Live-Duell können Verbindungsdienste und Mitspielende deine IP-Adresse sehen."
                : !rival && (
                    <>
                      „Online-Duell erstellen“ öffnet direkt einen Raum für bis
                      zu zwölf Personen mit einem zufälligen Spielnamen. Unter
                      „Online spielen“ kannst du deinen Namen wählen oder einem
                      Raum beitreten. {roomPrivacy}
                    </>
                  )}{" "}
              Teile die Einladung nur mit vertrauten Personen.
            </p>
          </>
        )}
        {mode === "waiting" && (
          <>
            <h2>Verbindung wird aufgebaut …</h2>
            <button onClick={exit}>Abbrechen</button>
          </>
        )}
        {mode === "failed" && (
          <>
            <h2>Keine Verbindung</h2>
            <p role="alert">
              {roomMissing
                ? "Der Raum ist nicht erreichbar. Bitte die einladende Person, das Duell geöffnet zu lassen oder einen neuen Link zu schicken."
                : "Lasst beide Spielseiten im Vordergrund und versucht es erneut. Falls euer Netzwerk WebRTC blockiert, wechselt zwischen WLAN und mobilen Daten."}
            </p>
            <div className="controls">
              <button onClick={() => start(true)}>Erneut versuchen</button>
              <button onClick={() => start(false)}>Solo starten</button>
              <button onClick={exit}>Zurück</button>
            </div>
          </>
        )}
        {playing && (
          <div className="match">
            <div>
              {mode === "solo" && soloMemory.temporary && (
                <p role="status">Die Ergebnisse bleiben nur in diesem Tab.</p>
              )}
              <div className="matchbar">
                <p className="score">
                  Runde {index + 1}/5 · {index + 1} {index ? "Punkte" : "Punkt"}{" "}
                  · Du {score(seed, answers.slice(0, index + Number(done)))}{" "}
                  {live &&
                    " · Gegenüber " +
                      score(seed, other.slice(0, index + Number(done)))}
                </p>
                {!live && !mine && (
                  <button
                    className="play-icon"
                    aria-label="Hinweis"
                    title="Hinweis"
                    aria-pressed={hint}
                    onClick={() => show(!hint)}
                  >
                    <Lightbulb />
                  </button>
                )}
                <button
                  className="play-icon"
                  aria-label="Beenden"
                  title="Beenden"
                  onClick={exit}
                >
                  <X />
                </button>
              </div>
              {live && (
                <div className="peer-progress" role="status">
                  Gegenüber · {other.length}/{rounds} beantwortet
                  <progress
                    aria-label="Fortschritt Gegenüber"
                    value={other.length}
                    max={rounds}
                  />
                </div>
              )}
              <h2>
                <CardText text={t.q} answers={done ? [t.target] : []} />
              </h2>
              <p>{board.kind === "teaching" ? "Übungsbild" : "Weiß am Zug"}</p>
              <div aria-live="polite">
                {done ? (
                  <>
                    <p>
                      <strong>
                        {mine === t.target ? "Richtig!" : "Lösung"}{" "}
                        <span className="answer-token right">{t.target}</span>
                      </strong>{" "}
                      <CardText text={t.why} answers={[t.target]} />
                    </p>
                    {live && <p>Gegenüber hat {theirs} gewählt.</p>}
                  </>
                ) : mine ? (
                  <p>Antwort gesendet. Warte auf die andere Person …</p>
                ) : (
                  hint && <p>{t.hint}</p>
                )}
                {lost && (other.length < rounds || answers.length < rounds) && (
                  <p role="alert">
                    Verbindung beendet. Du kannst dieselben Aufgaben allein
                    beenden.
                  </p>
                )}
              </div>
              <div className="controls">
                {lost && (other.length < rounds || answers.length < rounds) ? (
                  <button
                    onClick={() => {
                      link.current?.close();
                      disconnect(false);
                      remote([]);
                      change("solo");
                    }}
                  >
                    Solo fortsetzen
                  </button>
                ) : (
                  done && (
                    <button
                      autoFocus
                      className="cta"
                      onClick={() => {
                        if (index === rounds - 1) {
                          change("finished");
                          link.current?.close();
                        } else {
                          next(index + 1);
                          pick("");
                          show(false);
                        }
                      }}
                    >
                      {index === rounds - 1 ? "Ergebnis" : "Weiter"}{" "}
                      <ArrowRight size={17} />
                    </button>
                  )
                )}
              </div>
              {done && (
                <CardFeedback
                  id={"quiz." + index + "." + ((seed >> index) & 1)}
                />
              )}
            </div>
            <div>
              <svg
                className="demo"
                viewBox="-.72 -.03 8.78 8.78"
                aria-label="Spielbrett"
              >
                <PlayBoard
                  key={index}
                  board={board}
                  style={{ ...originalLook, pieces }}
                  stage={done ? 4 : 0}
                  palette={palette}
                  select={
                    mine || lost
                      ? undefined
                      : (s) => {
                          if (live && !link.current?.send(s)) {
                            disconnect(true);
                            return;
                          }
                          if (mode === "solo")
                            soloMemory.record(
                              soloId(seed, index),
                              s === t.target,
                            );
                          if (mode === "solo" && answers.length + 1 === rounds)
                            storeSetting(
                              "soloScore",
                              String(score(seed, [...answers, s])),
                            );
                          pick(s);
                          setAnswers([...answers, s]);
                        }
                  }
                />
              </svg>
              <label>
                Figuren{" "}
                <select
                  value={pieces}
                  onChange={(e) =>
                    style(e.target.value as Appearance["pieces"])
                  }
                >
                  {pieceStyles.map((v, i) => (
                    <option value={v} key={v}>
                      {
                        [
                          "Klassisch",
                          "Silhouette",
                          "Facette",
                          "Brettfreunde",
                          "Zauberhof",
                        ][i]
                      }
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}
        {mode === "finished" && (
          <>
            <h2>
              {against === undefined
                ? "Runde geschafft"
                : total === against
                  ? "Unentschieden"
                  : total > against
                    ? "Gewonnen!"
                    : "Duell beendet"}
            </h2>
            <p>
              Du hast <b>{total} von 15 Punkten</b> erreicht.{" "}
              {against !== undefined && "Gegenüber: " + against + " Punkte."}
            </p>
            <ol>
              {answers.map((a, i) => (
                <li key={i}>
                  {lesson(seed, i).q} ·{" "}
                  {a === lesson(seed, i).target ? (
                    "✓ "
                  ) : (
                    <>
                      <span className="answer-token wrong">{a}</span> →{" "}
                    </>
                  )}
                  <span className="answer-token right">
                    {lesson(seed, i).target}
                  </span>
                </li>
              ))}
            </ol>
            <p>
              Fordere jemanden mit denselben Aufgaben heraus. Der Link enthält
              deine Rundenergebnisse.
            </p>
            <LinkBox url={url} />
            <button onClick={fromLearning ? () => start(false) : exit}>Neue Partie</button>
            {fromLearning && <button onClick={exit}>Zurück zum Lernen</button>}
          </>
        )}
      </section>
    </>
  );
}
