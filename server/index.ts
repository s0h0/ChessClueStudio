import express from "express";
import { createServer } from "node:http";
import { createHmac, randomUUID } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";
import { PeerServer } from "peer";
import { Hub, type Hello } from "../src/online/hub.ts";
import { validCode, validProfile } from "../src/online/game.ts";
const app = express(),
  server = createServer(app);
const origins = (
  process.env.ORIGINS || "http://127.0.0.1:4173,http://127.0.0.1:5173"
).split(",");
const rooms = new Map<string, Hub>();
const limits = new Map<string, number>();
function allowed(ip: string) {
  const attempts = (limits.get(ip) || 0) + 1;
  limits.set(ip, attempts);
  return attempts <= 90;
}
setInterval(() => limits.clear(), 60000).unref();
app.get("/health", (_, res) => res.send("ok"));
app.get("/ice", (req, res) => {
  const o = req.headers.origin;
  if (!o || !origins.includes(o) || !allowed(req.ip || ""))
    return res.sendStatus(403);
  res.set("Access-Control-Allow-Origin", o).set("Cache-Control", "no-store");
  const { TURN_SECRET, TURN_HOST } = process.env;
  if (!TURN_SECRET || !TURN_HOST) return res.sendStatus(503);
  const username = Math.floor(Date.now() / 1000 + 3600) + ":" + randomUUID();
  const credential = createHmac("sha1", TURN_SECRET)
    .update(username)
    .digest("base64");
  res.json([
    {
      urls: [
        "turn:" + TURN_HOST + ":3478?transport=udp",
        "turn:" + TURN_HOST + ":3478?transport=tcp",
        "turns:" + TURN_HOST + ":5349?transport=tcp",
      ],
      username,
      credential,
    },
    { urls: "stun:" + TURN_HOST + ":3478" },
  ]);
});
const sockets = new WebSocketServer({ noServer: true, maxPayload: 2048 });
server.on("upgrade", (req, socket, head) => {
  if (req.url !== "/rooms") {
    socket.destroy();
    return;
  }
  if (
    !origins.includes(req.headers.origin || "") ||
    !allowed(req.socket.remoteAddress || "") ||
    sockets.clients.size >= 1000
  ) {
    socket.destroy();
    return;
  }
  sockets.handleUpgrade(req, socket, head, (ws) =>
    sockets.emit("connection", ws, req),
  );
});
if (process.env.ENABLE_PEER === "1")
  PeerServer({
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PEER_PORT || 9000),
    path: "/",
    proxied: true,
  });
sockets.on("connection", (ws) => {
  let client: ReturnType<Hub["attach"]>,
    alive = true,
    n = 0;
  const timeout = setTimeout(() => ws.close(), 8000);
  const heartbeat = setInterval(() => {
    if (!alive) return ws.terminate();
    alive = false;
    ws.ping();
  }, 10000);
  const rate = setInterval(() => (n = 0), 1000);
  ws.on("pong", () => (alive = true));
  ws.on("error", () => ws.terminate());
  ws.on("close", () => {
    clearTimeout(timeout);
    clearInterval(rate);
    clearInterval(heartbeat);
    client?.drop();
  });
  const wire = {
    send: (data: unknown) => {
      if (ws.readyState === WebSocket.OPEN && ws.bufferedAmount < 65536)
        ws.send(JSON.stringify(data));
      else ws.terminate();
    },
    close: () => ws.close(),
  };
  ws.on("message", (raw) => {
    if (++n > 20) return ws.close(1008);
    try {
      const data = JSON.parse(raw.toString());
      if (client) return client.receive(data);
      const h: Hello = data;
      if (
        !h ||
        typeof h.code !== "string" ||
        !validCode(h.code) ||
        !validProfile(h.profile) ||
        typeof h.create !== "boolean"
      )
        return ws.close(1008);
      let room = rooms.get(h.code);
      const reject = (error: string) => {
        wire.send({ error });
        ws.close();
      };
      if (h.create) {
        if (room)
          return reject(
            "Der Code ist schon vergeben. Erstelle einen neuen Raum.",
          );
        if (rooms.size >= 300) return reject("Gerade sind alle Räume belegt.");
        room = new Hub();
      }
      if (!room)
        return reject(
          "Raum nicht gefunden. Prüfe den Code und ob der Raum noch offen ist.",
        );
      client = room.attach(h, wire);
      if (!client) return ws.close();
      rooms.set(h.code, room);
      clearTimeout(timeout);
    } catch {
      ws.close(1008);
    }
  });
});
setInterval(() => {
  for (const [code, room] of rooms) {
    room.flush();
    if (room.game.phase === "closed") rooms.delete(code);
  }
}, 250);
server.listen(
  Number(process.env.PORT || 8787),
  process.env.HOST || "127.0.0.1",
  () => console.log("ChessClue room service ready"),
);
