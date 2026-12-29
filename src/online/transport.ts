import { lobbyNotice, withTcp } from "./recovery";
import { reportFailure } from "./report";
import { heartbeat } from "./heartbeat";
import { decoder, sendSnapshot } from "./frames";
import { trace, observe, safeType } from "./trace";
import { incoming } from "./protocol";
import type { DataConnection, PeerOptions, Peer as Client } from "peerjs";
import { mismatch, Hub, type Hello, type Message, type Command } from "./hub";
export const service = import.meta.env.VITE_ROOM_SERVER as string | undefined;
const signal = import.meta.env.VITE_PEER_SERVER as string | undefined;
async function options(): Promise<PeerOptions> {
  const u = signal ? new URL(signal) : undefined;
  const config: PeerOptions = u
    ? {
        host: u.hostname,
        port: Number(u.port || (u.protocol === "https:" ? 443 : 80)),
        path: u.pathname,
        secure: u.protocol === "https:",
      }
    : { secure: true };
  if (import.meta.env.VITE_ICE_URL) {
    trace("ICE config requested");
    const response = await fetch(import.meta.env.VITE_ICE_URL, {
      signal: AbortSignal.timeout(6000),
    });
    trace("ICE config HTTP " + response.status);
    if (!response.ok) throw Error("TURN");
    config.config = { iceServers: await response.json() };
  } else if (u?.hostname === "127.0.0.1") config.config = { iceServers: [] };
  return config;
}
export function connectRoom(
  hello: Hello,
  update: (m: Message) => void,
  status: (s: string) => void,
  channelProblem: (failed: boolean) => void = () => {},
) {
  trace(
    "session start " +
      (hello.create ? "host" : "guest") +
      " " +
      (service ? "WebSocket" : "WebRTC"),
  );
  const notice = lobbyNotice(channelProblem);
  let stopped = false,
    sequence = 0,
    attempt = 0,
    generation = 0,
    repairs = 0,
    joined = false;
  let release = () => {},
    send = (_m: Command) => {};
  let retry: ReturnType<typeof setTimeout>,
    timeout: ReturnType<typeof setTimeout>;
  let expiry: ReturnType<typeof setTimeout> | undefined;
  function restored() {
    clearTimeout(expiry);
    expiry = undefined;
    repairs = 0;
    joined = true;
    clearTimeout(timeout);
    status("");
  }
  const hosting = !service && hello.create;
  const hub = hosting ? new Hub() : undefined;
  const signalToken = hosting ? crypto.randomUUID() : undefined;
  // The host seat exists locally before the room is reachable.
  const local = hub?.attach(hello, {
    send: (m) => {
      if (joined && !stopped) update(m);
    },
    close: () => {},
  });
  const clock = hub ? setInterval(() => hub.flush(), 250) : undefined;
  let wake = () => {};
  const resume = () => {
    if (!document.hidden && navigator.onLine !== false && !stopped) wake();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("online", resume);
    window.addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", resume);
  }
  // The host owns the room. Losing the directory must not evict the host
  // or tear down established game channels. Back off until restored or closed.
  const repairDelay = () => Math.min(1500 * 2 ** Math.min(repairs++, 4), 20000);
  const hasGuests = () =>
    hub?.game.view(Date.now()).players.some((p, i) => i > 0 && p.online);
  function stop() {
    if (typeof window !== "undefined") {
      window.removeEventListener("online", resume);
      window.removeEventListener("pageshow", resume);
      document.removeEventListener("visibilitychange", resume);
    }
    if (stopped) return;
    trace("session stopped");
    notice.stop();
    stopped = true;
    generation++;
    clearTimeout(timeout);
    clearTimeout(retry);
    clearTimeout(expiry);
    clearInterval(clock);
    send = () => {};
    release();
  }
  function connectionFailed(error: string) {
    if (stopped) return;
    void reportFailure(joined ? "reconnect" : hello.create ? "create" : "join");
    fail(error);
  }
  function fail(error: string) {
    trace("session failed");
    stop();
    update({ error });
  }
  const mobileGuest = !service && !hello.create;
  let failure = "";
  async function open() {
    if (stopped) return;
    wake = () => {};
    const key = ++generation;
    trace("attempt " + ++sequence + (joined ? " reconnect" : " initial"));
    let probe: ReturnType<typeof heartbeat> | undefined;
    let verified = false;
    let stage = service ? "WebSocket" : "signaling";
    function timedOut() {
      if (!current()) return;
      trace(stage + " timeout");
      lost();
    }
    const current = () => !stopped && generation === key;
    function lost(reason?: unknown) {
      const missing = reason === "missing";
      if (!current()) return;
      trace(missing ? "peer-unavailable" : "connection lost");
      generation++;
      clearTimeout(timeout);
      release();
      if (!hub) send = () => {};
      if (mobileGuest && (missing || stage !== "signaling"))
        failure = missing
          ? "Raum nicht gefunden. Prüft den Code und lasst die Spielleitung den Raum im Vordergrund öffnen."
          : "Der Spielkanal antwortet nicht. Probiert dasselbe WLAN oder ein anderes Netz.";
      if (!joined && ++attempt >= (mobileGuest ? 24 : 5)) {
        connectionFailed(
          failure ||
            (missing
              ? "Raum nicht gefunden. Prüfe den Code und ob der Raum noch offen ist."
              : "Keine Verbindung. Prüft eure Internetverbindung und öffnet beide Spielseiten im Vordergrund."),
        );
        return;
      }
      if (joined && !hub)
        expiry ??= setTimeout(
          () =>
            connectionFailed(
              "Die Verbindung ist abgelaufen. Bitte um eine neue Einladung.",
            ),
          90000,
        );
      status(
        joined
          ? "Verbindung unterbrochen. Wir verbinden dich wieder …"
          : mobileGuest && !missing && stage === "RTC"
            ? "Verbindung noch nicht hergestellt. Lasst beide Seiten geöffnet. Wir versuchen es erneut …"
            : (hello.create
                ? "Raum wird eingerichtet"
                : "Wir suchen Raum " + hello.code) +
              " … Versuch " +
              (attempt + 1) +
              (mobileGuest ? " von 24" : " von 5"),
      );
      const delay = joined
        ? hub
          ? repairDelay()
          : 1500
        : Math.min(1200 * attempt, 4000);
      trace("retry in " + delay + "ms");
      retry = setTimeout(open, delay);
      wake = () => {
        if (stopped) return;
        clearTimeout(retry);
        void open();
      };
    }
    function receive(m: Message) {
      if (!current() || !m || typeof m !== "object") return;
      if ("error" in m) {
        if (typeof m.error !== "string") return fail("Ungültige Spieldaten.");
        trace(
          "room rejected " +
            (m.error === mismatch
              ? "version"
              : m.error === "Der Raum ist voll."
                ? "full"
                : m.error.startsWith("Die Partie läuft")
                  ? "running"
                  : m.error.startsWith("Raum nicht gefunden")
                    ? "missing"
                    : "unavailable"),
        );
        if (
          service &&
          !hello.create &&
          m.error.startsWith("Raum nicht gefunden")
        )
          return lost("missing");
        const permitted = [
          mismatch,
          "Dein Platz ist jetzt in einem anderen Tab geöffnet.",
          "Dieser Raum ist geschlossen.",
          "Die Partie läuft schon. Warte auf die nächste Einladung.",
          "Der Raum ist voll.",
        ];
        fail(
          typeof m.error === "string" &&
            (service || permitted.includes(m.error))
            ? m.error
            : "Dieser Raum ist nicht verfügbar.",
        );
        return;
      }
      if (!m.state || m.state.phase === "closed") {
        fail("Der Raum wurde geschlossen. Bitte um eine neue Einladung.");
        return;
      }
      const parsed = incoming.safeParse(m);
      if (!parsed.success) {
        trace("invalid room snapshot");
        fail("Ungültige Spieldaten. Bitte um eine neue Einladung.");
        return;
      }
      if (stage !== "active") trace("room accepted");
      stage = "active";
      trace(
        "snapshot " +
          parsed.data.state.phase +
          " players=" +
          parsed.data.state.players.length +
          " revision=" +
          parsed.data.state.revision,
      );
      if (mobileGuest && !verified) {
        clearTimeout(timeout);
        status("Verbindung wird geprüft …");
        probe?.ping();
      } else restored();
      update(parsed.data);
    }
    timeout = setTimeout(timedOut, 18000);
    try {
      if (service) {
        const ws = new WebSocket(service);
        release = () => ws.close();
        ws.onopen = () => {
          trace("WebSocket open, sending hello");
          stage = "room response";
          if (current())
            ws.send(
              JSON.stringify({ ...hello, create: hello.create && !joined }),
            );
        };
        ws.onmessage = (e) => {
          if (current()) {
            try {
              receive(JSON.parse(e.data));
            } catch {
              lost();
            }
          }
        };
        ws.onclose = (e) => {
          trace("WebSocket close " + (e?.code ?? "unknown"));
          lost();
        };
        ws.onerror = () => {
          trace("WebSocket error");
          lost();
        };
        send = (m) => {
          if (ws.readyState === 1) ws.send(JSON.stringify(m));
        };
        return;
      }
      if (typeof RTCPeerConnection === "undefined") {
        trace("WebRTC unsupported");
        return connectionFailed(
          "WebRTC fehlt. Öffne den Link direkt in einem aktuellen Browser.",
        );
      }
      trace("signaling start " + (signal ? "custom" : "PeerJS Cloud"));
      const [{ Peer, util }, config] = await Promise.all([
        import("peerjs"),
        options(),
      ]);
      if (!current()) return;
      if (!config.config && !signal) {
        config.config = {
          ...util.defaultConfig,
          iceServers: withTcp(util.defaultConfig.iceServers),
        };
        trace("PeerJS relay attempts UDP and TCP");
      }
      const address = "chessclue-v2-" + hello.code;
      const peer: Client = hub
        ? new Peer(address, { ...config, token: signalToken })
        : new Peer(config);
      let guest: DataConnection | undefined;
      let reconnect: ReturnType<typeof setTimeout> | undefined;
      release = () => {
        clearTimeout(reconnect);
        probe?.stop();
        peer.destroy();
      };
      // A signaling outage need not tear down established WebRTC channels.
      function signalLost() {
        if (!current() || guest?.open) return;
        if (!hub || !joined || peer.destroyed) return lost();
        // PeerJS may report both error and disconnected for the same outage.
        if (reconnect !== undefined) return;
        status(
          "Einladungen pausiert. Tab offen lassen. Wir verbinden automatisch …",
        );
        clearTimeout(timeout);
        function repair() {
          clearTimeout(reconnect);
          reconnect = undefined;
          wake = () => {};
          if (!current()) return;
          timeout = setTimeout(() => {
            if (!current()) return;
            if (!hasGuests() || peer.destroyed) return timedOut();
            // Cancel only the stalled signaling socket, not the WebRTC games.
            if (!peer.disconnected) peer.disconnect();
            else signalLost();
          }, 18000);
          try {
            if (peer.disconnected) {
              trace("signaling reconnect");
              peer.reconnect();
              const started = Date.now();
              wake = () => {
                if (!current() || peer.open || Date.now() - started < 5000)
                  return;
                if (hasGuests()) return;
                lost();
                wake();
              };
            } else if (!peer.open && !hasGuests()) lost();
          } catch {
            lost();
          }
        }
        wake = repair;
        reconnect = setTimeout(repair, repairDelay());
      }
      peer.on("error", (e) => {
        trace("peer error " + safeType(e.type));
        if (!current() || guest?.open) return;
        if (e.type === "peer-unavailable") {
          if (!hub) lost("missing");
          return;
        }
        if (hub && e.type === "webrtc") return;
        if (hub && !joined && e.type === "unavailable-id") {
          fail("Der Code ist schon vergeben. Erstelle einen neuen Raum.");
          return;
        }
        signalLost();
      });
      peer.on("disconnected", () => {
        if (current() && !guest?.open) trace("signaling disconnected");
        signalLost();
      });
      peer.on("connection", (c) => {
        if (
          !hub ||
          !current() ||
          c.label !== "room-v2" ||
          c.serialization !== "json"
        ) {
          c.close();
          return;
        }
        trace("incoming offer");
        const report = notice.offer();
        const notify = (failed: boolean) => {
          if (current()) report(failed);
        };
        observe(c, notify);
        serve(hub, c, notify);
      });
      peer.on("open", () => {
        if (!current()) return;
        trace("signaling open");
        if (hub) {
          wake = () => {
            if (peer.disconnected || peer.destroyed) signalLost();
          };
          trace("host ready");
          clearTimeout(reconnect);
          reconnect = undefined;
          restored();
          send = (m) => local?.receive(m);
          hub.flush(true);
          return;
        }
        stage = "RTC";
        clearTimeout(timeout);
        timeout = setTimeout(timedOut, 18000);
        const c = peer.connect(address, {
          label: "room-v2",
          serialization: "json",
          reliable: true,
        });
        guest = c;
        observe(c);
        c.on("open", () => {
          if (current()) {
            failure = "";
            stage = "room response";
            trace("sending hello");
            c.send(hello);
          }
        });
        probe = heartbeat(
          () => {
            if (current() && c.open) c.send("ping");
          },
          () => {
            if (!current() || verified) return;
            verified = true;
            trace("round trip verified");
            restored();
          },
          () => {
            if (!current()) return;
            trace("round trip timeout");
            lost();
          },
        );
        wake = () => {
          if (!current()) return;
          if (stage === "active") probe?.ping();
          else if (peer.disconnected || peer.destroyed) lost();
        };
        const frame = decoder(receive, () => {
          if (current()) {
            trace("invalid snapshot frame");
            lost();
          }
        });
        c.on("data", (packet) => {
          if (!current()) return;
          if (packet === "pong") probe?.pong();
          else frame(packet);
        });
        c.on("close", lost);
        c.on("error", lost);
        send = (m) => {
          if (c.open) c.send(m);
        };
      });
    } catch {
      trace("connection setup failed");
      lost();
    }
  }
  expiry = setTimeout(
    () =>
      connectionFailed(
        failure ||
          "Keine Verbindung. Prüft, ob der Raum offen ist und beide Geräte online sind.",
      ),
    mobileGuest ? 90000 : 45000,
  );
  const start = setTimeout(open, 0);
  return {
    send: (m: Command) => send(m),
    close: () => {
      clearTimeout(start);
      stop();
    },
  };
}
export function serve(
  hub: Hub,
  c: DataConnection,
  notify: (failed: boolean) => void,
) {
  let client: ReturnType<Hub["attach"]>;
  const timer = setTimeout(() => {
    trace("channel timeout");
    if (!c.open) notify(true);
    c.close();
  }, 20000);
  let watchdog: ReturnType<typeof setTimeout>;
  function alive() {
    clearTimeout(watchdog);
    watchdog = setTimeout(() => {
      trace("guest heartbeat timeout");
      drop();
      c.close();
    }, 14000);
  }
  function drop() {
    clearTimeout(watchdog);
    clearTimeout(timer);
    client?.drop();
  }
  c.on("close", drop);
  c.on("error", drop);
  c.on("data", (raw) => {
    if (client) {
      if (raw === "ping") {
        if (c.open) {
          alive();
          c.send("pong");
        }
        return;
      }
      client.receive(raw as Command);
      return;
    }
    trace("received hello");
    client = hub.attach(raw as Hello, {
      send: (m) => {
        if (c.open) sendSnapshot(m, (packet) => c.send(packet));
      },
      close: () => c.close(),
    });
    trace(client ? "guest accepted" : "guest rejected");
    if (client && c.open) {
      clearTimeout(timer);
      alive();
    }
  });
}
