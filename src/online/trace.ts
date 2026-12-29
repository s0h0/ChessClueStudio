import type { DataConnection } from "peerjs";

// Tab-local, bounded and never persisted. Only record local event labels,
// browser enums and counts, never received messages, URLs or identifiers.
let lines: string[] = [];
const listeners = new Set<() => void>();
let dropped = 0;
export const snapshot = () => lines;
export const discarded = () => dropped;
export function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
export function clearTrace() {
  lines = [];
  dropped = 0;
  listeners.forEach((fn) => fn());
}
export function trace(label: string) {
  if (lines.length >= 2000) {
    lines = lines.slice(1);
    dropped++;
  }
  lines = [...lines, new Date().toISOString() + " " + label];
  listeners.forEach((fn) => fn());
}
const types = [
  "peer-unavailable",
  "unavailable-id",
  "disconnected",
  "network",
  "browser-incompatible",
  "invalid-id",
  "invalid-key",
  "server-error",
  "socket-error",
  "socket-closed",
  "webrtc",
  "ssl-unavailable",
  "invalid-serialization",
  "datachannel",
  "not-open",
  "message-too-big",
];
export const safeType = (type: unknown) =>
  typeof type === "string" && types.includes(type) ? type : "unknown";
let channel = 0;
export function observe(
  c: DataConnection,
  problem?: (failed: boolean) => void,
) {
  const name = "RTC " + ++channel + " ";
  const log = (label: string) => trace(name + label);
  log("channel created");
  c.on("open", () => log("channel open"));
  c.on("close", () => log("channel closed"));
  c.on("error", (e) => log("channel error " + safeType(e.type)));
  const pc = c.peerConnection;
  if (!pc) return;
  let opened = false;
  let closed = false;
  c.on("close", () => {
    closed = true;
  });
  c.on("open", () => {
    opened = true;
    problem?.(false);
  });
  const state = () => {
    log(
      "ICE=" +
        pc.iceConnectionState +
        " gathering=" +
        pc.iceGatheringState +
        " connection=" +
        pc.connectionState +
        " signaling=" +
        pc.signalingState,
    );
    if (
      !opened &&
      !closed &&
      (pc.connectionState === "failed" || pc.iceConnectionState === "failed")
    )
      problem?.(true);
  };
  state();
  for (const key of [
    "iceconnectionstatechange",
    "icegatheringstatechange",
    "connectionstatechange",
    "signalingstatechange",
  ])
    pc.addEventListener(key, state);
  pc.addEventListener("icecandidate", ({ candidate }) =>
    log(
      candidate
        ? "candidate " +
            (candidate.type || "unknown") +
            " " +
            (candidate.protocol || "")
        : "gathering complete",
    ),
  );
  pc.addEventListener("icecandidateerror", (e) =>
    log("ICE error " + e.errorCode),
  );
  c.on("open", () => {
    if (!pc.getStats) return;
    void pc
      .getStats()
      .then((stats) => {
        stats.forEach((pair) => {
          if (
            pair.type !== "candidate-pair" ||
            !pair.nominated ||
            pair.state !== "succeeded"
          )
            return;
          const kind = (id: string) => {
            const value = stats.get(id)?.candidateType;
            return ["host", "srflx", "prflx", "relay"].includes(value)
              ? value
              : "unknown";
          };
          log(
            "route " +
              kind(pair.localCandidateId) +
              " → " +
              kind(pair.remoteCandidateId),
          );
        });
      })
      .catch(() => log("stats unavailable"));
  });
}
