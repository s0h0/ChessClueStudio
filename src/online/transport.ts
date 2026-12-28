import { incoming } from "./protocol";
import type { DataConnection, PeerOptions, Peer as Client } from "peerjs";
import { mismatch, Hub, type Hello, type Message, type Command } from "./hub";
export const service = import.meta.env.VITE_ROOM_SERVER as string | undefined;
const signal = import.meta.env.VITE_PEER_SERVER as string | undefined;
async function options(): Promise<PeerOptions> {
  if (!signal) return { secure: true };
  const u = new URL(signal);
  const config: PeerOptions = {
    host: u.hostname,
    port: Number(u.port || (u.protocol === "https:" ? 443 : 80)),
    path: u.pathname,
    secure: u.protocol === "https:",
  };
  if (import.meta.env.VITE_ICE_URL) {
    const response = await fetch(import.meta.env.VITE_ICE_URL, {
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw Error("TURN");
    config.config = { iceServers: await response.json() };
  } else if (u.hostname === "127.0.0.1") config.config = { iceServers: [] };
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
  const local = hub?.attach(hello, { send: update, close: () => {} });
  const clock = hub ? setInterval(() => hub.flush(), 250) : undefined;
  function stop() {
    stopped = true;
    generation++;
    clearTimeout(timeout);
    clearTimeout(retry);
    clearTimeout(expiry);
    clearInterval(clock);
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
    function lost() {
      if (!current()) return;
      generation++;
      clearTimeout(timeout);
      release();
      send = () => {};
      if (!joined && ++attempt >= 3) {
        fail(
          "Keine Verbindung. Prüfe den Raumcode und das Netzwerk. Lass die Spielleitung den Raum geöffnet halten.",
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
      status("Verbindung unterbrochen. Wir verbinden dich wieder …");
      retry = setTimeout(open, 1500);
    }
    function receive(m: Message) {
      if (!current() || !m || typeof m !== "object") return;
      if ("error" in m) {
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
      const peer: Client = hub ? new Peer(address, config) : new Peer(config);
      release = () => peer.destroy();
      peer.on("error", (e) => {
        if (!current()) return;
        if (e.type === "peer-unavailable" && !joined && !hub) {
          fail(
            "Raum nicht gefunden. Prüfe den Code und ob der Raum noch offen ist.",
          );
          return;
        }
        if (hub && (e.type === "peer-unavailable" || e.type === "webrtc"))
          return;
        lost();
      });
      peer.on("disconnected", lost);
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
          restored();
          send = (m) => local?.receive(m);
          return;
        }
        const c = peer.connect(address, {
          label: "room-v2",
          serialization: "json",
          reliable: true,
        });
        c.on("open", () => c.send(hello));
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
