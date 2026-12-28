import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Share2, Users, Wifi, Lightbulb, X } from "lucide-react";
import { Diagram } from "../board";
import { empty, originalLook } from "../model";
import { connectRoom, service } from "./transport";
import {
  generateName,
  nameLimit,
  validName,
  validProfile,
  leaderboard,
  icons,
  levels,
  rules,
  newCode,
  validCode,
  minimum,
  capacity,
  task,
  type Profile,
  type Action,
  type Settings,
  type Snapshot,
} from "./game";
import type { Hello } from "./hub";

const germanPieces: Record<string, string> = {
  k: "König",
  q: "Dame",
  r: "Turm",
  b: "Läufer",
  n: "Springer",
  p: "Bauer",
};
function pieceLabel(piece: string) {
  if (piece === ".") return "leer";
  const key = piece.toLowerCase();
  return germanPieces[key] + (piece === key ? ", schwarz" : ", weiß");
}
const palette = empty().layout.palette;
const title = (p: Profile) => icons[p.icon] + " " + p.name;
function outcome(r: { square: string; points: number }) {
  return r.square
    ? r.square + " · " + (r.points ? "Richtig +" + r.points : "Falsch")
    : "Zeit abgelaufen · Keine Antwort";
}
const storage = (code: string) => "chessclue-room-" + code;
function recover(code: string): Hello | null {
  try {
    const h = JSON.parse(sessionStorage.getItem(storage(code)) || "null");
    if (h?.code === code && validProfile(h.profile) && (!h.create || service))
      return { ...h, create: false };
  } catch {}
  return null;
}
function remember(code: string, h?: Hello) {
  try {
    if (h) sessionStorage.setItem(storage(code), JSON.stringify(h));
    else sessionStorage.removeItem(storage(code));
  } catch {}
}
export function Online({
  initial,
  exit,
}: {
  initial: string;
  exit: () => void;
}) {
  const [session, set] = useState<Hello | null>(() => recover(initial));
  const [code, enter] = useState(initial),
    [suggestion] = useState(generateName),
    [name, choose] = useState(suggestion),
    [icon, avatar] = useState(0);
  const nickname = name.trim().normalize("NFC") || suggestion;
  const valid = validName(nickname);
  function join(create: boolean) {
    if (!valid) return;
    const h = {
      create,
      code: create ? newCode() : code,
      token: crypto.randomUUID(),
      profile: { name: nickname, icon },
    };
    history.replaceState(null, "", "#spielen/raum/" + h.code);
    set(h);
  }
  if (session)
    return (
      <Room
        hello={session}
        exit={() => {
          remember(session.code);
          exit();
        }}
      />
    );
  return (
    <div className="online">
      <small>ChessClue · Gemeinsam spielen</small>
      <h2>{initial ? "Du bist eingeladen!" : "Online spielen"}</h2>
      <p>Wähle dein Bild und deinen Spielnamen. Kein Konto nötig.</p>
      <div className="setup">
        <div className="panel">
          <div className="portraits" role="group" aria-label="Dein Bild">
            {icons.map((v, i) => (
              <button
                key={i}
                aria-pressed={i === icon}
                aria-label={"Bild " + v}
                onClick={() => avatar(i)}
              >
                {v}
              </button>
            ))}
          </div>
          <label>
            Dein Spielname{" "}
            <input
              className="nickname"
              autoComplete="off"
              maxLength={nameLimit}
              value={name}
              placeholder={suggestion}
              aria-describedby="name-help"
              aria-invalid={!valid}
              onFocus={(e) => e.target.select()}
              onChange={(e) => choose(e.target.value)}
            />
          </label>
          <p className="fine" id="name-help" role="status">
            {valid
              ? "Nutze einen Spitznamen, keinen echten Namen. Lass das Feld leer für " +
                suggestion +
                "."
              : "Beginne mit einem Buchstaben. Erlaubt sind bis zu 16 Zeichen mit Buchstaben, Zahlen, einzelnen Leerzeichen oder Bindestrichen."}
          </p>
        </div>
        <div className="panel">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (validCode(code)) join(false);
            }}
          >
            <label>
              Raumcode
              <input
                autoCapitalize="characters"
                autoComplete="off"
                placeholder="K7X4P2"
                value={code}
                onChange={(e) =>
                  enter(
                    e.target.value.toUpperCase().replace(/\s/g, "").slice(0, 6),
                  )
                }
              />
            </label>
            {code && !validCode(code) && (
              <p className="fine">Sechs Zeichen, ohne I, O, 0 oder 1.</p>
            )}
            <button className="cta" disabled={!valid || !validCode(code)}>
              Raum beitreten
            </button>
          </form>
          {!initial && (
            <button disabled={!valid} onClick={() => join(true)}>
              <Users size={18} />
              Raum erstellen
            </button>
          )}
        </div>
      </div>
      <p className="fine">
        Teile deinen Code nur mit Menschen, die du kennst.{" "}
        {service
          ? "Der Spielserver sieht deine IP-Adresse und speichert den Spielstand vorübergehend."
          : "Die Spielleitung lässt diesen Tab offen. Bei WebRTC können Verbindungsdienste und Mitspielende deine IP-Adresse sehen."}
      </p>
      <button onClick={exit}>Zurück</button>
    </div>
  );
}
function Invite({ code }: { code: string }) {
  const url = location.href.split("#")[0] + "#spielen/raum/" + code;
  const [msg, note] = useState("");
  return (
    <div className="panel invite">
      <QRCodeSVG
        value={url}
        size={150}
        marginSize={4}
        title="QR-Code zum Beitreten"
      />
      <div>
        <small>Raumcode</small>
        <strong>{code}</strong>
        <div className="controls">
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                note("Link kopiert");
              } catch {
                note(url);
              }
            }}
          >
            <Copy size={16} />
            Link kopieren
          </button>
          {typeof navigator.share === "function" && (
            <button
              onClick={() =>
                navigator
                  .share({ title: "ChessClue", url })
                  .catch(() => note(url))
              }
            >
              <Share2 size={16} />
              Teilen
            </button>
          )}
        </div>
        <span role="status">{msg}</span>
      </div>
    </div>
  );
}
type Send = (a: Action) => void;
function Options({
  s,
  host,
  send,
}: {
  s: Snapshot;
  host: boolean;
  send: Send;
}) {
  const v = s.settings;
  function change(p: Partial<Settings>) {
    send({ type: "settings", value: { ...v, ...p } });
  }
  return (
    <div className="panel">
      <div className="options">
        <label>
          Spielmodus
          <select
            disabled={!host}
            value={v.mode}
            onChange={(e) =>
              change({ mode: e.target.value as Settings["mode"] })
            }
          >
            {(Object.keys(rules) as Settings["mode"][]).map((k) => (
              <option disabled={capacity(k) < s.players.length} key={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        <label>
          Schwierigkeit
          <select
            disabled={!host}
            value={v.level}
            onChange={(e) =>
              change({ level: e.target.value as Settings["level"] })
            }
          >
            {Object.keys(levels).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Aufgaben
          <select
            disabled={!host}
            value={v.count}
            onChange={(e) => change({ count: +e.target.value })}
          >
            <option>5</option>
            <option>10</option>
          </select>
        </label>
        <label>
          Zeit je Runde
          <select
            disabled={!host || v.mode === "Training"}
            value={v.seconds}
            onChange={(e) => change({ seconds: +e.target.value })}
          >
            {[0, 15, 30, 60].map((n) => (
              <option key={n} value={n} disabled={!n && v.mode === "Blitz"}>
                {n ? n + " Sekunden" : "Ohne Limit"}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>{rules[v.mode]}</p>
      <small>
        {minimum(v.mode)}
        {capacity(v.mode) > minimum(v.mode)
          ? " bis " + capacity(v.mode)
          : ""}{" "}
        Personen
      </small>
    </div>
  );
}
function Room({ hello, exit }: { hello: Hello; exit: () => void }) {
  const [data, update] = useState<{ state: Snapshot; id: string }>(),
    [error, fail] = useState(""),
    [status, info] = useState("Verbindung wird aufgebaut …");
  const connection = useRef<ReturnType<typeof connectRoom> | null>(null);
  useEffect(() => {
    const link = connectRoom(
      hello,
      (m) => {
        if ("error" in m) {
          remember(hello.code);
          fail(m.error);
        } else {
          remember(hello.code, hello);
          update(m);
        }
      },
      info,
    );
    connection.current = link;
    return () => link.close();
  }, [hello]);
  const s = data?.state;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [s?.phase, s?.round]);
  function send(action: Action) {
    if (s) connection.current?.send({ action, revision: s.revision });
  }
  if (error)
    return (
      <div>
        <p role="alert">{error}</p>
        <button onClick={exit}>Zurück zur Spielauswahl</button>
      </div>
    );
  if (!s || !data)
    return (
      <div>
        <p role="status">{status}</p>
        <button onClick={exit}>Abbrechen</button>
      </div>
    );
  const me = s.players.find((p) => p.id === data.id)!;
  const host = me === s.players[0],
    all = s.players.every((p) => p.ready),
    mode = s.settings.mode;
  const total = s.players.reduce((n, p) => n + p.score, 0);
  const podium = leaderboard(s);
  const result = s.phase === "result",
    lobby = s.phase === "lobby",
    playing = s.phase === "play";
  function leave() {
    if (
      !lobby &&
      !result &&
      !window.confirm(
        host
          ? "Raum für alle schließen? Die Partie endet."
          : "Wirklich gehen? Die Partie endet für alle.",
      )
    )
      return;
    send({ type: "leave" });
    exit();
  }
  return (
    <div className="online">
      <div className="roomline">
        <button
          className="play-icon"
          onClick={leave}
          aria-label={host ? "Raum schließen" : "Raum verlassen"}
          title={host ? "Raum schließen" : "Raum verlassen"}
        >
          <X />
        </button>
        <small>
          {lobby ? "Lobby" : mode} · {hello.code}
        </small>
        <span role="status">
          <Wifi size={16} />
          {status || (s.paused ? "Pause" : "Verbunden")}
        </span>
      </div>
      {s.paused && (
        <p role="alert">
          Wir warten bis zu 90 Sekunden auf die Verbindung. Lass diesen Tab
          offen.
        </p>
      )}
      {lobby && (
        <>
          <h2>Wer spielt mit?</h2>
          {s.notice && <p>{s.notice}</p>}
        </>
      )}
      {result && (
        <h2>
          {mode === "Training"
            ? "Gut geübt!"
            : mode === "Team"
              ? total >= s.goal
                ? "Teamziel erreicht!"
                : "Weiter zusammen üben!"
              : podium[1].place === 1
                ? "Geteilter Sieg!"
                : title(podium[0].player) + " gewinnt!"}
        </h2>
      )}
      {mode === "Team" && !lobby && (
        <p className="score">
          Gemeinsam · {total} von {s.goal} Punkten
        </p>
      )}
      {result ? (
        <table className="leaderboard">
          <caption>Rangliste</caption>
          <thead>
            <tr>
              <th scope="col">Platz</th>
              <th scope="col">Name</th>
              <th scope="col">Richtig</th>
              <th scope="col">Punkte</th>
            </tr>
          </thead>
          <tbody>
            {podium.map(({ player: p, place, correct }) => (
              <tr key={p.id} className={p === me ? "self" : ""}>
                <td>{place}.</td>
                <th scope="row">
                  {title(p)}
                  {p === me ? " (du)" : ""}
                  {mode === "Überleben" && <span> ♥ {p.hearts}</span>}
                  {(!p.online || p.ready) && (
                    <span>{p.online ? "Revanche" : "Offline"}</span>
                  )}
                </th>
                <td>
                  {correct}/{p.history.length}
                </td>
                <td>{p.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          {playing && s.players.length > 2 && (
            <div role="status" className="answer-summary">
              {s.players.filter((p) => p.answered).length} von{" "}
              {s.players.length} haben geantwortet
            </div>
          )}
          <div
            className={lobby ? "roster" : "roster progress-strip"}
            aria-live="polite"
          >
            {s.players.map((p) => (
              <div key={p.id} className={p === me ? "self" : ""}>
                <b>
                  {title(p)}
                  {p === me ? " (du)" : ""}
                </b>
                {!lobby && (
                  <span>
                    {p.score} P. {mode === "Überleben" && "♥ " + p.hearts} ·{" "}
                    {p.history.length + Number(p.answered)}/{s.settings.count}
                    <progress
                      aria-label={"Fortschritt " + p.name}
                      value={p.history.length + Number(p.answered)}
                      max={s.settings.count}
                    />
                  </span>
                )}
                <span>
                  {!p.online
                    ? "Offline"
                    : playing
                      ? p.answered
                        ? "Antwort gesendet"
                        : "Überlegt"
                      : p.ready
                        ? "Bereit"
                        : lobby
                          ? "Noch nicht bereit"
                          : ""}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <fieldset disabled={!!status || s.paused}>
        {lobby && (
          <>
            <Options s={s} host={host} send={send} />
            <div className="controls">
              <button
                className={me.ready ? "" : "cta"}
                onClick={() => send({ type: "ready" })}
              >
                {me.ready ? "Bereit zurücknehmen" : "Ich bin bereit"}
              </button>
              {host ? (
                <button
                  className="cta"
                  disabled={!all || s.players.length < minimum(mode)}
                  onClick={() => send({ type: "start" })}
                >
                  Spiel starten
                </button>
              ) : (
                <span>Die Spielleitung startet die Partie.</span>
              )}
            </div>
            {host ? (
              <Invite code={hello.code} />
            ) : (
              <details>
                <summary>Einladung anzeigen</summary>
                <Invite code={hello.code} />
              </details>
            )}
            <p className="fine">
              Wer die laufende Partie verlässt, beendet sie für alle. Bei zehn
              Aufgaben oder einem einzelnen Thema wiederholen sich Übungsbilder,
              teils gespiegelt.
            </p>
          </>
        )}
        {s.phase === "countdown" && (
          <h2 role="status">Los geht’s in {s.remaining} …</h2>
        )}
        {(playing || s.phase === "review") && (
          <Round
            key={s.round}
            blocked={!!status || s.paused}
            s={s}
            me={me}
            send={send}
          />
        )}
        {result && (
          <>
            <h3>Alle Antworten</h3>
            <div className="results">
              {s.players.map((p) => (
                <div className="panel" key={p.id}>
                  <b>
                    {title(p)} · {p.history.filter((r) => r.points).length} von{" "}
                    {p.history.length} richtig
                  </b>
                  <ol>
                    {p.history.map((r, i) => (
                      <li key={i}>{outcome(r)}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <button
              className="cta"
              disabled={me.ready}
              onClick={() => send({ type: "again" })}
            >
              {me.ready ? "Warte auf die anderen …" : "Revanche"}
            </button>
          </>
        )}
      </fieldset>
    </div>
  );
}
function Round({
  blocked,
  s,
  me,
  send,
}: {
  blocked: boolean;
  s: Snapshot;
  me: Snapshot["players"][number];
  send: Send;
}) {
  const [picked, pick] = useState(""),
    [hint, show] = useState(false);
  const t = task(s.current),
    review = s.phase === "review",
    locked = review || me.answered || blocked || !!picked;
  useEffect(() => {
    if (blocked && !me.answered) pick("");
  }, [blocked, me.answered]);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [review]);
  const [cell, focus] = useState(t.board.orientation === "black" ? "h1" : "a8");
  const board = {
    ...t.board,
    marks: review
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
  return (
    <div className="match">
      <div>
        <p className="score">
          Runde {s.round + 1}/{s.settings.count} · {s.current.index + 1} P.{" "}
          {s.remaining > 0 && " · " + s.remaining + " s"}
        </p>
        <h2
          tabIndex={-1}
          ref={heading}
          aria-label={
            review
              ? "Lösung " + t.target + ". " + t.why
              : "Runde " + (s.round + 1) + ". " + t.q
          }
        >
          {t.q}
        </h2>
        <p className="fine">
          {board.kind === "teaching" ? "Übungsbild" : "Weiß am Zug"}
          <span className="keyhint">
            {" "}
            · Pfeiltasten zum Bewegen, Enter zum Antworten
          </span>
        </p>
        {review ? (
          <>
            <p>
              <strong>Lösung · {t.target}</strong> {t.why}
            </p>
            {s.players.map((p) => {
              const r = p.history[s.round];
              return (
                <div key={p.id}>
                  {title(p)} · {outcome(r)}
                </div>
              );
            })}
          </>
        ) : (
          s.settings.mode === "Training" &&
          (hint ? (
            <p>{t.hint}</p>
          ) : (
            <button
              className="play-icon"
              aria-label="Tipp zeigen"
              title="Tipp zeigen"
              onClick={() => show(true)}
            >
              <Lightbulb />
            </button>
          ))
        )}
      </div>
      <svg
        className="demo"
        viewBox="-.72 -.03 8.78 8.78"
        aria-label="Spielbrett"
      >
        <Diagram
          board={board}
          style={{ ...originalLook, pieces: "pals" }}
          palette={palette}
          accessible={{
            active: cell,
            focus,
            label: (s, p) => s + " " + pieceLabel(p),
          }}
          select={
            locked
              ? undefined
              : (square) => {
                  pick(square);
                  send({ type: "answer", square });
                }
          }
          externalCoordinates
        />
      </svg>
      <div className="controls">
        {review ? (
          <button
            className="cta"
            disabled={me.ready}
            onClick={() => send({ type: "next" })}
          >
            {me.ready
              ? "Warte auf die anderen …"
              : s.round + 1 === s.settings.count ||
                  s.players.some((p) => !p.hearts)
                ? "Ergebnis"
                : "Weiter"}
          </button>
        ) : (
          <span role="status">
            {me.answered
              ? "Antwort gesendet"
              : picked
                ? "Wird gesendet …"
                : "Tippe auf ein Feld, um zu antworten."}
          </span>
        )}
      </div>
    </div>
  );
}
