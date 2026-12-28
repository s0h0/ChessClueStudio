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
    const response = await fetch(import.meta.env.VITE_ICE_URL, {
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw Error("TURN");
    config.config = { iceServers: await response.json() };
  } else if (u?.hostname === "127.0.0.1") config.config = { iceServers: [] };
  return config;
}
export function connectRoom(
  hello: Hello,
  update: (m: Message) => void,
  status: (s: string) => void,
) {
  let stopped = false,
    attempt = 0,
    generation = 0,
    joined = false;
  let release = () => {},
    send = (_m: Command) => {};
  let retry: ReturnType<typeof setTimeout>,
    timeout: ReturnType<typeof setTimeout>;
  let expiry: ReturnType<typeof setTimeout> | undefined;
  function restored() {
    clearTimeout(expiry);
    expiry = undefined;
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
  function stop() {
    if (stopped) return;
    stopped = true;
    generation++;
    clearTimeout(timeout);
    clearTimeout(retry);
    clearTimeout(expiry);
    clearInterval(clock);
    send = () => {};
    release();
  }
  function fail(error: string) {
    stop();
    update({ error });
  }
  async function open() {
    if (stopped) return;
    const key = ++generation;
    const current = () => !stopped && generation === key;
    function lost(reason?: unknown) {
      const missing = reason === "missing";
      if (!current()) return;
      generation++;
      clearTimeout(timeout);
      release();
      if (!hub) send = () => {};
      if (!joined && ++attempt >= 5) {
        fail(
          missing
            ? "Raum nicht gefunden. Prüfe den Code und ob der Raum noch offen ist."
            : "Keine Verbindung. Prüft eure Internetverbindung und öffnet beide Spielseiten im Vordergrund.",
        );
        return;
      }
      if (joined)
        expiry ??= setTimeout(
          () =>
            fail(
              "Die Verbindung ist abgelaufen. Bitte um eine neue Einladung.",
            ),
          90000,
        );
      status(
        joined
          ? "Verbindung unterbrochen. Wir verbinden dich wieder …"
          : (hello.create
              ? "Raum wird eingerichtet"
              : "Wir suchen Raum " + hello.code) +
              " … Versuch " +
              (attempt + 1) +
              " von 5",
      );
      retry = setTimeout(open, joined ? 1500 : Math.min(1200 * attempt, 4000));
    }
    function receive(m: Message) {
      if (!current() || !m || typeof m !== "object") return;
      if ("error" in m) {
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
        fail("Ungültige Spieldaten. Bitte um eine neue Einladung.");
        return;
      }
      restored();
      update(parsed.data);
    }
    timeout = setTimeout(lost, 14000);
    try {
      if (service) {
        const ws = new WebSocket(service);
        release = () => ws.close();
        ws.onopen = () => {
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
        ws.onclose = lost;
        ws.onerror = lost;
        send = (m) => {
          if (ws.readyState === 1) ws.send(JSON.stringify(m));
        };
        return;
      }
      const [{ Peer }, config] = await Promise.all([
        import("peerjs"),
        options(),
      ]);
      if (!current()) return;
      const address = "chessclue-v2-" + hello.code;
      const peer: Client = hub
        ? new Peer(address, { ...config, token: signalToken })
        : new Peer(config);
      let guest: DataConnection | undefined;
      let reconnect: ReturnType<typeof setTimeout> | undefined;
      release = () => {
        clearTimeout(reconnect);
        peer.destroy();
      };
      // A signaling outage need not tear down established WebRTC channels.
      function signalLost() {
        if (!current() || guest?.open) return;
        if (!hub || !joined || peer.destroyed) return lost();
        status("Einladungen kurz pausiert. Wir verbinden dich wieder …");
        clearTimeout(reconnect);
        clearTimeout(timeout);
        expiry ??= setTimeout(
          () =>
            fail("Die Verbindung ist abgelaufen. Erstelle einen neuen Raum."),
          90000,
        );
        reconnect = setTimeout(() => {
          if (!current()) return;
          timeout = setTimeout(lost, 14000);
          try {
            if (peer.disconnected) peer.reconnect();
            else if (!peer.open) lost();
          } catch {
            lost();
          }
        }, 1500);
      }
      peer.on("error", (e) => {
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
      peer.on("disconnected", signalLost);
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
        serve(hub, c);
      });
      peer.on("open", () => {
        if (!current()) return;
        if (hub) {
          clearTimeout(reconnect);
          restored();
          send = (m) => local?.receive(m);
          hub.flush(true);
          return;
        }
        const c = peer.connect(address, {
          label: "room-v2",
          serialization: "json",
          reliable: true,
        });
        guest = c;
        c.on("open", () => {
          if (current()) c.send(hello);
        });
        c.on("data", (m) => receive(m as Message));
        c.on("close", lost);
        c.on("error", lost);
        send = (m) => {
          if (c.open) c.send(m);
        };
      });
    } catch {
      lost();
    }
  }
  expiry = setTimeout(
    () =>
      fail(
        "Keine Verbindung. Prüft, ob der Raum offen ist und beide Geräte online sind.",
      ),
    45000,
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
function serve(hub: Hub, c: DataConnection) {
  let client: ReturnType<Hub["attach"]>;
  const timer = setTimeout(() => c.close(), 10000);
  function drop() {
    clearTimeout(timer);
    client?.drop();
  }
  c.on("close", drop);
  c.on("error", drop);
  c.on("data", (raw) => {
    if (client) {
      client.receive(raw as Command);
      return;
    }
    client = hub.attach(raw as Hello, {
      send: (m) => {
        if (c.open) c.send(m);
      },
      close: () => c.close(),
    });
    if (client) clearTimeout(timer);
  });
}
