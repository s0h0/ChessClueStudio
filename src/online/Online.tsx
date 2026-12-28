import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Share2, Users, Wifi, Lightbulb, X } from "lucide-react";
import { PlayBoard } from "../PlayBoard";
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
import { roomCode, codeHint, roomURL } from "./invitation";
import type { Hello } from "./hub";

export const roomPrivacy = service
  ? "Der Spielserver sieht deine IP-Adresse und speichert den Spielstand vorübergehend."
  : "Die Spielleitung lässt diesen Tab offen. Bei WebRTC können Verbindungsdienste und Mitspielende deine IP-Adresse sehen.";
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
    if (
      validCode(code) &&
      h?.code === code &&
      validProfile(h.profile) &&
      typeof h.create === "boolean" &&
      typeof h.token === "string" &&
      /^[-a-f0-9]{36}$/.test(h.token)
    )
      return {
        code,
        token: h.token,
        profile: h.profile,
        create: h.create && !service,
      };
  } catch {}
  return null;
}
function remember(code: string, h?: Hello) {
  try {
    if (h) sessionStorage.setItem(storage(code), JSON.stringify(h));
    else sessionStorage.removeItem(storage(code));
  } catch {}
}
function newSession(profile: Profile, code?: string): Hello {
  return {
    create: code === undefined,
    code: code ?? newCode(),
    token: crypto.randomUUID(),
    profile,
  };
}
export function Online({
  direct = false,
  initial,
  exit,
}: {
  direct?: boolean;
  initial: string;
  exit: () => void;
}) {
  const [saved] = useState(() => recover(roomCode(initial)));
  const [code, enter] = useState(saved?.create ? "" : roomCode(initial)),
    [suggestion] = useState(generateName),
    [name, choose] = useState(saved?.profile.name ?? suggestion),
    [icon, avatar] = useState(saved?.profile.icon ?? 0);
  const [session, set] = useState<Hello | null>(() =>
    direct
      ? newSession({ name: suggestion, icon: 0 })
      : saved?.create
        ? null
        : saved,
  );
  useEffect(() => {
    if (!session) return;
    const target = "#spielen/raum/" + session.code;
    if (location.hash === target) return;
    if (direct && !location.hash.startsWith("#spielen/raum"))
      history.pushState(null, "", target);
    else history.replaceState(null, "", target);
  }, [session]);
  const invited = initial && !saved?.create;
  const [notice, explain] = useState(
    saved?.create
      ? "Durch das Neuladen wurde dein Raum geschlossen. Erstelle einen neuen Raum und teile den neuen Code."
      : "",
  );
  const nickname = name.trim().normalize("NFC") || suggestion;
  const valid = validName(nickname);
  function join(create: boolean) {
    if (!valid || (!create && !validCode(code))) return;
    const h = newSession({ name: nickname, icon }, create ? undefined : code);
    explain("");
    set(h);
  }
  if (session)
    return (
      <Room
        hello={session}
        edit={() => {
          remember(session.code);
          history.replaceState(null, "", "#spielen/raum");
          explain("");
          set(null);
          window.scrollTo(0, 0);
        }}
        exit={() => {
          remember(session.code);
          exit();
        }}
      />
    );
  return (
    <div className="online">
      <small>ChessClue · Gemeinsam spielen</small>
      <h2>{invited ? "Du bist eingeladen!" : "Online spielen"}</h2>
      {notice && <p role="alert">{notice}</p>}
      <form
        className="setup"
        onSubmit={(e) => {
          e.preventDefault();
          join(false);
        }}
      >
        <div className="panel">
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
          <details className="avatar-choice">
            <summary>{icons[icon]} Bild ändern</summary>
            <div className="portraits" role="group" aria-label="Dein Bild">
              {icons.map((v, i) => (
                <button
                  type="button"
                  key={i}
                  aria-pressed={i === icon}
                  aria-label={"Bild " + v}
                  onClick={() => avatar(i)}
                >
                  {v}
                </button>
              ))}
            </div>
          </details>
        </div>
        <div className="panel">
          <label>
            Raumcode
            <input
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="K7X4P2"
              value={code}
              aria-describedby="code-help"
              spellCheck={false}
              enterKeyHint="go"
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                enter(roomCode(e.target.value));
                explain("");
              }}
            />
          </label>
          <p className="fine" id="code-help" role="status">
            {!valid && validCode(code)
              ? "Code vollständig. Prüfe deinen Spielnamen."
              : codeHint(code)}
          </p>
          <button
            type="submit"
            className="cta"
            disabled={!valid || !validCode(code)}
          >
            Raum beitreten
          </button>
          {!invited && !code && (
            <button type="button" disabled={!valid} onClick={() => join(true)}>
              <Users size={18} />
              Raum erstellen
            </button>
          )}
        </div>
      </form>
      <p className="fine">
        Teile deinen Code nur mit Menschen, die du kennst. {roomPrivacy}
      </p>
      <button onClick={exit}>Zurück</button>
    </div>
  );
}
function Invite({ code }: { code: string }) {
  const url = roomURL(location, code);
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
        {msg === url ? (
          <input
            className="link-copy"
            aria-label="Einladungslink"
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
          />
        ) : (
          <span role="status">{msg}</span>
        )}
        {!service && (
          <p className="fine">Lass diesen Tab offen. Nicht neu laden.</p>
        )}
      </div>
    </div>
  );
}
type Send = (a: Action) => void;
function Options({ s, send }: { s: Snapshot; send: Send }) {
  const v = s.settings;
  function change(p: Partial<Settings>) {
    send({ type: "settings", value: { ...v, ...p } });
  }
  return (
    <div className="panel">
      <div className="options">
        <label>
          Schwierigkeit
          <select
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
            disabled={v.mode === "Training"}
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
function Room({
  hello,
  exit,
  edit,
}: {
  hello: Hello;
  exit: () => void;
  edit: () => void;
}) {
  const [attempt, retry] = useState(0);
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
  }, [hello, attempt]);
  const s = data?.state;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [s?.phase, s?.round]);
  function send(action: Action) {
    if (s) connection.current?.send({ action, revision: s.revision });
  }
  if (error)
    return (
      <div className="online">
        <h2>Raum {hello.code}</h2>
        <p role="alert">{error}</p>
        {error.includes("voll") && (
          <p>
            Für mehr als zwei Personen kann die Spielleitung Team oder Turnier
            wählen, solange die Lobby offen ist.
          </p>
        )}
        <div className="controls">
          {!hello.create && !error.includes("anderen Tab") && (
            <button
              className="cta"
              onClick={() => {
                fail("");
                update(undefined);
                info("Wir versuchen es erneut …");
                retry((n) => n + 1);
              }}
            >
              Erneut versuchen
            </button>
          )}
          <button onClick={edit}>
            {hello.create ? "Neuen Raum einrichten" : "Code ändern"}
          </button>
          <button onClick={exit}>Zurück zur Spielauswahl</button>
        </div>
      </div>
    );
  if (!s || !data)
    return (
      <div className="online">
        <h2>
          {hello.create ? "Wir öffnen deinen Raum" : "Raum " + hello.code}
        </h2>
        <p role="status">{status}</p>
        <p className="fine">
          Lasst beide Seiten geöffnet. Bei einer kurzen Unterbrechung versuchen
          wir es automatisch erneut.
        </p>
        <button onClick={edit}>Abbrechen</button>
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
  // Only the directory is offline when a browser host loses signaling.
  // Active WebRTC channels and the local clock keep running.
  const blocked =
    s.paused || (!!status && (lobby || !hello.create || !!service));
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
          {host && (
            <label className="mode-choice">
              Spielmodus
              <select
                disabled={blocked}
                value={mode}
                onChange={(e) =>
                  send({
                    type: "settings",
                    value: {
                      ...s.settings,
                      mode: e.target.value as Settings["mode"],
                    },
                  })
                }
              >
                {(Object.keys(rules) as Settings["mode"][]).map((k) => (
                  <option
                    key={k}
                    value={k}
                    disabled={capacity(k) < s.players.length}
                  >
                    {k} · {minimum(k)}
                    {capacity(k) > minimum(k) ? "–" + capacity(k) : ""} Personen
                  </option>
                ))}
              </select>
            </label>
          )}
          {host && !status && <Invite code={hello.code} />}
          <h2>
            Wer spielt mit?{" "}
            <small>
              {s.players.length}/{capacity(mode)}
            </small>
          </h2>
          {!blocked && (
            <p className="lobby-step" role="status">
              {s.players.length < minimum(mode)
                ? "Noch " +
                  (minimum(mode) - s.players.length) +
                  (minimum(mode) - s.players.length === 1
                    ? " Person fehlt. "
                    : " Personen fehlen. ") +
                  (host ? "Teile die Einladung." : "Warte auf die anderen.")
                : !me.ready
                  ? "Tippe auf „Ich bin bereit“."
                  : !all
                    ? "Wir warten, bis alle bereit sind."
                    : host
                      ? "Alle bereit! Starte die Partie."
                      : "Alle bereit! Die Spielleitung startet."}
            </p>
          )}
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
      <fieldset disabled={blocked}>
        {lobby && (
          <>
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
              <>
                <Options s={s} send={send} />
                <p className="fine">
                  Für 3–4 Personen wähle Team oder Turnier, für 5–8 Turnier.
                  Änderungen setzen die Bereitschaft zurück.
                </p>
              </>
            ) : (
              <>
                <p>
                  {mode} · {s.settings.level} · {s.settings.count} Aufgaben ·{" "}
                  {s.settings.seconds
                    ? s.settings.seconds + " s"
                    : "Ohne Limit"}
                </p>
                <p className="fine">{rules[mode]}</p>
                <details>
                  <summary>Einladung anzeigen</summary>
                  <Invite code={hello.code} />
                </details>
              </>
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
          <Round key={s.round} blocked={blocked} s={s} me={me} send={send} />
        )}
        {result && (
          <>
            <button
              className="cta"
              disabled={me.ready}
              onClick={() => send({ type: "again" })}
            >
              {me.ready ? "Warte auf die anderen …" : "Revanche"}
            </button>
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
        <PlayBoard
          board={board}
          style={{ ...originalLook, pieces: "pals" }}
          palette={palette}
          select={
            locked
              ? undefined
              : (square) => {
                  pick(square);
                  send({ type: "answer", square });
                }
          }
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
