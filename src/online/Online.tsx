import { Diagnostics } from "./Diagnostics";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  ArrowRight,
  Timer,
  Star,
  ShieldCheck,
  UserRound,
  KeyRound,
  Copy,
  Share2,
  Users,
  Wifi,
  X,
} from "lucide-react";
import { AnswerText } from "../pool/CardText";
import { label, type Exercise } from "../pool/catalogue";
import { Question } from "../pool/Player";
import { validResponse, betaPool } from "../pool/engine";
import { catalogue, teamRole } from "./game";
import { connectRoom, service } from "./transport";
import {
  roomSetupMs,
  seatRecoveryMs,
  enough,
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
import { roomVersion as version, type Hello } from "./hub";

export const roomPrivacy = service
  ? "Der Spielserver sieht deine IP-Adresse und speichert den Spielstand vorübergehend."
  : "Die Spielleitung lässt diesen Tab offen. Bei WebRTC können Verbindungsdienste und Mitspielende deine IP-Adresse sehen.";
const title = (p: Profile) => icons[p.icon] + " " + p.name;
function outcome(
  r: { square: string; points: number },
  team = false,
  format?: Exercise["format"],
) {
  if (!r.square) return <span>Zeit abgelaufen · Keine Antwort</span>;
  return (
    <span className="outcome">
      <span
        className={"answer-token " + (r.points ? "right" : team ? "" : "wrong")}
      >
        {format ? (
          <AnswerText value={r.square} format={format} lang="de" />
        ) : (
          // History has no format, so it cannot distinguish sets from moves.
          r.square
            .split(" ")
            .map((s) => label(s, "de"))
            .join(", ")
        )}
      </span>{" "}
      {r.points ? "Richtig +" + r.points : team ? "Team · 0 P." : "Falsch"}
    </span>
  );
}
const storage = (code: string) => "chessclue-room-" + code;
function recover(code: string): Hello | null {
  try {
    const h = JSON.parse(sessionStorage.getItem(storage(code)) || "null");
    if (
      h?.version === version &&
      validCode(code) &&
      h?.code === code &&
      validProfile(h.profile) &&
      typeof h.create === "boolean" &&
      typeof h.token === "string" &&
      /^[-a-f0-9]{36}$/.test(h.token)
    )
      return {
        version,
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
    version,
    create: code === undefined,
    code: code ?? newCode(),
    token: crypto.randomUUID(),
    profile,
  };
}
export function Online(props: {
  direct?: boolean;
  initial: string;
  exit: () => void;
}) {
  const debug = props.initial === "debug";
  return (
    <Diagnostics expanded={debug}>
      <RoomEntry {...props} initial={debug ? "" : props.initial} />
    </Diagnostics>
  );
}
function RoomEntry({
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
  if (!betaPool.length)
    return (
      <p role="alert">Aufgaben werden geprüft. Bitte aktualisiere das Spiel.</p>
    );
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
    <div className="online online-entry">
      <div className="entry-banner">
        <div>
          <small>ChessClue · 2–12 Personen</small>
          <h2>{invited ? "Du bist eingeladen!" : "Online spielen"}</h2>
        </div>
        <Users size={42} aria-hidden="true" />
      </div>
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
            <UserRound size={17} aria-hidden="true" /> Dein Spielname{" "}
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
            <KeyRound size={17} aria-hidden="true" /> Raumcode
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
            Raum beitreten <ArrowRight size={18} aria-hidden="true" />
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
        <ShieldCheck size={16} aria-hidden="true" /> Teile deinen Code nur mit
        Menschen, die du kennst. {roomPrivacy}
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
          Thema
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
      {!enough(v) && (
        <p role="alert">
          Bitte wählt eine kürzere Runde oder ein anderes Thema.
        </p>
      )}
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
  const [channelFailed, channelProblem] = useState(false);
  const [attempt, retry] = useState(0);
  const [data, update] = useState<{ state: Snapshot; id: string }>(),
    [error, fail] = useState(""),
    [status, info] = useState("Verbindung wird aufgebaut …");
  const connection = useRef<ReturnType<typeof connectRoom> | null>(null);
  useEffect(() => {
    channelProblem(false);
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
      channelProblem,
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
            Alle {capacity("Klassisch")} Plätze sind belegt. Versuche es erneut,
            sobald jemand die Lobby verlässt.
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
          Lasst beide Spielseiten im Vordergrund. Wir versuchen es bis zu{" "}
          {roomSetupMs / 60_000} Minuten lang automatisch.
        </p>
        <button onClick={edit}>Abbrechen</button>
      </div>
    );
  const me = s.players.find((p) => p.id === data.id)!;
  const host = me === s.players[0],
    all = s.players.every((p) => p.ready),
    mode = s.settings.mode;
  const total =
    mode === "Team" && s.settings.level === "Gemischt"
      ? me.score
      : s.players.reduce((n, p) => n + p.score, 0);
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
        <span
          role="status"
          className={status || s.paused ? "connection pending" : "connection"}
        >
          <Wifi size={16} />
          {status ||
            (s.paused
              ? "Pause"
              : !service && !hello.create
                ? "Verbindung geprüft"
                : "Verbunden")}
        </span>
      </div>
      {s.paused && (
        <p role="alert">
          Wir warten bis zu {seatRecoveryMs / 60_000} Minuten auf die
          Verbindung. Lass diesen Tab offen.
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
          {host && channelFailed && !status && (
            <p role="status">
              Ein Gast konnte sich nicht verbinden. Lasst beide Spielseiten
              offen und probiert dasselbe private WLAN.
            </p>
          )}
          {host &&
            !status &&
            (s.players.length === capacity(mode) ? (
              <details>
                <summary>Raum voll · Einladung anzeigen</summary>
                <Invite code={hello.code} />
              </details>
            ) : (
              <Invite code={hello.code} />
            ))}
          <h2>
            Wer spielt mit?{" "}
            <small className="seat-summary">
              {s.players.length}/{capacity(mode)} ·{" "}
              {s.players.filter((p) => p.ready).length} bereit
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
          {lobby && s.players.length > 4 && (
            <div className="fine">↕ Liste scrollen, um alle zu sehen</div>
          )}
          <div
            className={
              lobby
                ? "roster" + (s.players.length > 4 ? " large-roster" : "")
                : "roster progress-strip"
            }
            tabIndex={s.players.length > 4 ? 0 : undefined}
            role="group"
            aria-label="Mitspielende"
            aria-live="polite"
          >
            {s.players.map((p) => (
              <div
                key={p.id}
                className={p === me ? "self" : ""}
                data-ready={lobby ? p.ready : p.answered}
              >
                <b>
                  <span className="avatar">{icons[p.icon]}</span>
                  {p === me ? "Du · " : ""}
                  {p.name}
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
                <span className="seat-state">
                  {p.online && (lobby ? p.ready : playing && p.answered) && (
                    <Check size={14} aria-hidden="true" />
                  )}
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
                  disabled={
                    !enough(s.settings) ||
                    !all ||
                    s.players.length < minimum(mode)
                  }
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
                  Die Spielleitung zählt als ein Platz. Änderungen setzen die
                  Bereitschaft zurück.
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
              Wer die laufende Partie verlässt, beendet sie für alle. Entdecken
              mischt alle Formate. Team mit gemischtem Thema wechselt zwischen
              Angriff und Abwehr.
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
            <Replay history={me.history} />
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
                      <li key={i}>
                        {outcome(
                          r,
                          mode === "Team",
                          catalogue.get(r.exercise ?? "")?.format,
                        )}
                      </li>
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
function Replay({
  history,
}: {
  history: Snapshot["players"][number]["history"];
}) {
  const missed = history.flatMap((r) =>
    !r.points && r.exercise && catalogue.has(r.exercise)
      ? [catalogue.get(r.exercise)!]
      : [],
  );
  const [index, show] = useState(-1),
    [response, reveal] = useState<string>();
  if (!missed.length) return null;
  const e = missed[index];
  return e ? (
    <section>
      <h3>
        Wiederholen · {index + 1}/{missed.length}
      </h3>
      <Question
        key={index}
        e={e}
        lang="de"
        submit={reveal}
        locked={response !== undefined}
        reveal={response}
      />
      <button
        onClick={() => {
          reveal(undefined);
          show(response !== undefined ? index + 1 : -1);
        }}
      >
        {response === undefined
          ? "Zurück"
          : index === missed.length - 1
            ? "Fertig"
            : "Nächste Aufgabe"}
      </button>
    </section>
  ) : (
    <button onClick={() => show(0)}>
      Fehler wiederholen · {missed.length}
    </button>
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
  const [picked, pick] = useState("");
  const sending = useRef(false);
  const t = task(s.current),
    review = s.phase === "review",
    locked = review || me.answered || blocked || !!picked;
  useEffect(() => {
    if (blocked && !me.answered) {
      pick("");
      sending.current = false;
    }
  }, [blocked, me.answered]);
  const role = teamRole(s, me.id);
  return (
    <div className="match pool-match">
      <div className="round-banner">
        <b>
          Runde {s.round + 1}/{s.settings.count}
        </b>
        <div className="round-track" aria-hidden="true">
          {Array.from({ length: s.settings.count }, (_, i) => (
            <i
              key={i}
              className={i < s.round ? "past" : i === s.round ? "now" : ""}
            />
          ))}
        </div>
        {s.remaining > 0 && (
          <span className={s.remaining <= 5 ? "urgent" : ""}>
            <Timer size={16} />
            {s.remaining} s
          </span>
        )}
        <span className="stakes">
          <Star size={15} fill="currentColor" />
          {s.current.index + 1} P.
        </span>
      </div>
      <Question
        e={t.e}
        role={role}
        lang="de"
        locked={locked}
        help={s.settings.mode === "Training"}
        reveal={review ? me.history[s.round].square : undefined}
        submit={(square) => {
          if (locked || sending.current || !validResponse(t.e, square)) return;
          sending.current = true;
          pick(square);
          send({ type: "answer", square });
        }}
      />
      {review && (
        <div
          className={
            s.players.length > 4 ? "round-results round-list" : "round-results"
          }
          tabIndex={s.players.length > 4 ? 0 : undefined}
        >
          {s.players.map((p) => (
            <div key={p.id}>
              <b>{title(p)}</b>{" "}
              {outcome(p.history[s.round], !!role, t.e.format)}
            </div>
          ))}
        </div>
      )}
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
          <span role="status" className={me.answered ? "sent" : "awaiting"}>
            {me.answered && <Check size={16} aria-hidden="true" />}
            {me.answered ? (
              <>
                Antwort gesendet
                {picked && (
                  <>
                    {" "}
                    ·{" "}
                    <AnswerText value={picked} format={t.e.format} lang="de" />
                  </>
                )}{" "}
                · Warte auf die Auflösung
              </>
            ) : picked ? (
              "Wird gesendet …"
            ) : (
              "Deine Antwort steht noch aus."
            )}
          </span>
        )}
      </div>
    </div>
  );
}
