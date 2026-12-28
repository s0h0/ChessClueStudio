import { EventEmitter } from "node:events";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { connect } from "../src/live";

const peers: FakePeer[] = [];
class FakePeer extends EventEmitter {
  destroy = vi.fn(() => this.emit("disconnected"));
  constructor(
    public id: unknown,
    public options: unknown,
  ) {
    super();
    peers.push(this);
  }
  connect() {
    return Object.assign(new EventEmitter(), {
      label: "chessclue-v1",
      close: vi.fn(),
      send: vi.fn(),
    });
  }
}
vi.mock("peerjs", () => ({ Peer: FakePeer }));
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("location", { hostname: "localhost" });
  peers.length = 0;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("keeps the original invitation through idle time and a signaling drop", async () => {
  const ready = vi.fn(),
    failed = vi.fn(),
    event = vi.fn();
  const link = connect("test", true, 3, ready, event, failed);
  await vi.dynamicImportSettled();
  peers[0].emit("open");
  await vi.advanceTimersByTimeAsync(300000);
  expect(peers).toHaveLength(1);
  peers[0].emit("error", { type: "network" });
  peers[0].emit("disconnected");
  await vi.advanceTimersByTimeAsync(1000);
  await vi.dynamicImportSettled();
  expect(peers).toHaveLength(2);
  expect(peers[1].id).toBe("cc-test");
  expect(peers[1].options).toEqual(peers[0].options);
  peers[1].emit("open");
  const channel = peers[1].connect();
  peers[1].emit("connection", channel);
  channel.emit("open");
  expect(event).toHaveBeenCalledWith({ type: "start", seed: 3 });
  expect(failed).not.toHaveBeenCalled();
  channel.emit("close");
  await vi.advanceTimersByTimeAsync(60000);
  expect(failed).toHaveBeenCalledTimes(1);
  expect(peers).toHaveLength(2);
  link.close();
});
it("retries a missing host and cancels pending guest retries on exit", async () => {
  const failed = vi.fn();
  const link = connect("test", false, 1, vi.fn(), vi.fn(), failed);
  await vi.dynamicImportSettled();
  peers[0].emit("error", { type: "peer-unavailable" });
  await vi.advanceTimersByTimeAsync(1000);
  await vi.dynamicImportSettled();
  expect(peers).toHaveLength(2);
  peers[1].emit("error", { type: "peer-unavailable" });
  link.close();
  await vi.advanceTimersByTimeAsync(60000);
  expect(peers).toHaveLength(2);
  expect(failed).not.toHaveBeenCalled();
});
it("bounds guest negotiation time even when signaling hangs", async () => {
  const failed = vi.fn();
  connect("test", false, 1, vi.fn(), vi.fn(), failed);
  await vi.dynamicImportSettled();
  await vi.advanceTimersByTimeAsync(45000);
  await vi.dynamicImportSettled();
  expect(failed).toHaveBeenCalledTimes(1);
  expect(peers.at(-1)?.destroy).toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});
