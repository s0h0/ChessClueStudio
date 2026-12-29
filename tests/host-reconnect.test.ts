import { EventEmitter } from "node:events";
import { afterEach, expect, it, vi } from "vitest";
import { roomVersion } from "../src/online/hub";

const peers: FakePeer[] = [];
class FakePeer extends EventEmitter {
  disconnected = true;
  destroy = vi.fn();
  reconnect = vi.fn(() => {
    this.disconnected = false;
  });
  disconnect = vi.fn(() => {
    this.disconnected = true;
    this.emit("disconnected");
  });
  constructor(
    public id: string,
    public options: unknown,
  ) {
    super();
    peers.push(this);
  }
}
vi.mock("peerjs", () => ({
  Peer: FakePeer,
  util: { defaultConfig: { iceServers: [] } },
}));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  peers.length = 0;
});
async function host() {
  vi.useFakeTimers();
  vi.stubGlobal("RTCPeerConnection", class {});
  vi.stubEnv("VITE_ROOM_SERVER", "");
  vi.stubEnv("VITE_ICE_URL", "");
  const { connectRoom } = await import("../src/online/transport");
  const update = vi.fn(),
    status = vi.fn();
  const link = connectRoom(
    {
      profile: { name: "Otter", icon: 1 },
      token: crypto.randomUUID(),
      code: "ABCDEF",
      create: true,
      version: roomVersion,
    },
    update,
    status,
  );
  await vi.advanceTimersByTimeAsync(0);
  await vi.dynamicImportSettled();
  peers[0].emit("open");
  return { link, update, status };
}
it("keeps the host seat through a long directory outage and stops on exit", async () => {
  const { link, update, status } = await host();
  const first = update.mock.calls[0][0];
  peers[0].emit("disconnected");
  for (let i = 0; i < 8; i++) {
    await vi.advanceTimersByTimeAsync(16000);
    await vi.dynamicImportSettled();
  }
  expect(update.mock.calls.some(([m]) => m.error)).toBe(false);
  expect(peers.length).toBeGreaterThan(1);
  const last = peers.at(-1)!;
  expect(last.id).toBe(peers[0].id);
  expect(last.options).toEqual(peers[0].options);
  last.emit("open");
  expect(status).toHaveBeenLastCalledWith("");
  expect(update.mock.calls.at(-1)![0].id).toBe(first.id);
  last.emit("disconnected");
  link.close();
  expect(vi.getTimerCount()).toBe(0);
});
it("preserves a responsive guest when directory repair stalls", async () => {
  const { link, update, status } = await host();
  const peer = peers[0];
  const channel = Object.assign(new EventEmitter(), {
    open: true,
    label: "room-v2",
    serialization: "json",
    send: vi.fn(),
    close: vi.fn(),
  });
  peer.emit("connection", channel);
  channel.emit("data", {
    profile: { name: "Biber", icon: 2 },
    token: crypto.randomUUID(),
    create: false,
    code: "ABCDEF",
    version: roomVersion,
  });
  peer.emit("error", { type: "network" });
  peer.emit("disconnected");
  await vi.advanceTimersByTimeAsync(1500);
  expect(peer.reconnect).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 11; i++) {
    await vi.advanceTimersByTimeAsync(10000);
    channel.emit("data", "ping");
  }
  expect(peer.destroy).not.toHaveBeenCalled();
  expect(peer.reconnect).toHaveBeenCalled();
  expect(peer.disconnect).toHaveBeenCalled();
  peer.emit("open");
  expect(status).toHaveBeenLastCalledWith("");
  expect(update.mock.calls.at(-1)![0].state.players).toHaveLength(2);
  channel.emit("close");
  link.close();
});
