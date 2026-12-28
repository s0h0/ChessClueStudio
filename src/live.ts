import type { DataConnection, Peer as Client } from "peerjs";
import { isSquare, rounds } from "./match";
export type LiveEvent =
  | { type: "start"; seed: number }
  | { type: "answer"; index: number; square: string }
  | { type: "end" };
export function connect(
  id: string,
  host: boolean,
  seed: number,
  ready: () => void,
  event: (e: LiveEvent) => void,
  failed: (roomMissing: boolean) => void,
) {
  let peer: Client | undefined,
    channel: DataConnection | undefined,
    closed = false,
    started = false;
  let sent = 0,
    received = 0;
  let timer = setTimeout(fail, 18000);
  function stop() {
    closed = true;
    clearTimeout(timer);
    channel?.close();
    peer?.destroy();
  }
  function fail(roomMissing = false) {
    if (!closed) {
      stop();
      failed(roomMissing);
    }
  }
  function attach(c: DataConnection) {
    if (started || closed || c.label !== "chessclue-v1") {
      c.close();
      return;
    }
    // A guest may retry before the abandoned offer times out.
    const previous = channel;
    channel = c;
    previous?.close();
    function dropped() {
      if (closed || channel !== c) return;
      if (!host || started) return fail();
      // Keep the advertised Peer ID available for the next attempt.
      clearTimeout(timer);
      channel = undefined;
      c.close();
    }
    clearTimeout(timer);
    timer = setTimeout(dropped, 20000);
    c.on("close", dropped);
    c.on("error", dropped);
    c.on("open", () => {
      if (closed || channel !== c) return;
      if (host) {
        clearTimeout(timer);
        started = true;
        c.send({ type: "start", seed });
        event({ type: "start", seed });
      }
    });
    c.on("data", (raw) => {
      if (closed || channel !== c || !raw || typeof raw !== "object") return;
      const m = raw as Record<string, unknown>;
      if (
        !host &&
        !started &&
        m.type === "start" &&
        typeof m.seed === "number" &&
        Number.isInteger(m.seed) &&
        m.seed >= 0 &&
        m.seed <= 31
      ) {
        clearTimeout(timer);
        started = true;
        event({ type: "start", seed: m.seed });
      } else if (
        started &&
        m.type === "answer" &&
        m.index === received &&
        received <= sent &&
        received < rounds &&
        isSquare(m.square)
      ) {
        event({ type: "answer", index: received++, square: m.square });
      } else if (m.type === "end") {
        stop();
        event({ type: "end" });
      }
    });
  }
  void import("peerjs")
    .then(({ Peer }) => {
      if (closed) return;
      // A local signaling server is only used by the development integration test.
      const local =
        import.meta.env.DEV &&
        location.hostname === "127.0.0.1" &&
        import.meta.env.VITE_LOCAL_PEER === "1";
      const config = local
        ? {
            host: "127.0.0.1",
            port: 9000,
            path: "/",
            secure: false,
            config: { iceServers: [] },
          }
        : { secure: true };
      peer = host ? new Peer("cc-" + id, config) : new Peer(config);
      peer.on("error", (error) => {
        if (channel?.open) return;
        // PeerJS also reports negotiation errors from abandoned offers here.
        if (
          host &&
          (error.type === "peer-unavailable" || error.type === "webrtc")
        )
          return;
        fail(error.type === "peer-unavailable");
      });
      peer.on("connection", (c) => (host ? attach(c) : c.close()));
      peer.on("open", () => {
        if (!peer || closed) return;
        if (host) {
          clearTimeout(timer);
          ready();
        } else
          attach(
            peer.connect("cc-" + id, {
              label: "chessclue-v1",
              serialization: "json",
              reliable: true,
            }),
          );
      });
    })
    .catch(() => fail());
  return {
    close() {
      if (channel?.open) channel.send({ type: "end" });
      stop();
    },
    send(square: string) {
      if (
        !channel?.open ||
        !started ||
        closed ||
        sent >= rounds ||
        sent > received ||
        !isSquare(square)
      )
        return false;
      channel.send({ type: "answer", index: sent++, square });
      return true;
    },
  };
}
