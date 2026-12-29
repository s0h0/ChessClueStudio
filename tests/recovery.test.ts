import { test, expect, vi } from "vitest";
import {
  foregroundDeadline,
  lobbyNotice,
  withTcp,
} from "../src/online/recovery";
import { observe } from "../src/online/trace";
import type { DataConnection } from "peerjs";

test("host can resume after a long app switch, with a bounded visible budget", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const doc = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal("document", doc);
  function change(hidden: boolean) {
    doc.hidden = hidden;
    doc.dispatchEvent(new Event("visibilitychange"));
  }
  try {
    const expire = vi.fn();
    const cancel = foregroundDeadline(expire);
    vi.advanceTimersByTime(12000);
    change(true);
    vi.advanceTimersByTime(110000);
    change(false);
    vi.advanceTimersByTime(77999);
    change(false);
    expect(expire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(expire).toHaveBeenCalledOnce();
    cancel();
    change(true);
    const stop = foregroundDeadline(expire);
    stop();
    change(false);
    vi.advanceTimersByTime(120000);
    expect(expire).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

test("adds TCP without changing STUN, credentials or PeerJS defaults", () => {
  const servers = [
    { urls: "stun:example.org" },
    {
      urls: ["turn:example.org:3478"],
      username: "test",
      credential: "fixture",
    },
  ];
  expect(withTcp(servers)).toEqual([
    servers[0],
    {
      ...servers[1],
      urls: ["turn:example.org:3478", "turn:example.org:3478?transport=tcp"],
    },
  ]);
  expect(servers[1].urls).toHaveLength(1);
});

test("a failed channel can have disconnected ICE; 701 alone does not mean failure", () => {
  const pc = Object.assign(new EventTarget(), {
    iceConnectionState: "disconnected",
    connectionState: "connecting",
  });
  const problem = vi.fn();
  const channel = Object.assign(new EventTarget(), {
    peerConnection: pc,
    on: EventTarget.prototype.addEventListener,
  });
  observe(channel as unknown as DataConnection, problem);
  pc.dispatchEvent(
    Object.assign(new Event("icecandidateerror"), { errorCode: 701 }),
  );
  expect(problem).not.toHaveBeenCalled();
  pc.connectionState = "failed";
  pc.dispatchEvent(new Event("connectionstatechange"));
  expect(problem).toHaveBeenLastCalledWith(true);
  channel.dispatchEvent(new Event("open"));
  expect(problem).toHaveBeenLastCalledWith(false);
});

test("late failures cannot replace newer success and unattended notices expire", () => {
  vi.useFakeTimers();
  try {
    const show = vi.fn();
    const notice = lobbyNotice(show);
    const old = notice.offer();
    notice.offer()(false);
    old(true);
    expect(show).toHaveBeenLastCalledWith(false);
    notice.offer()(true);
    expect(show).toHaveBeenLastCalledWith(true);
    vi.advanceTimersByTime(20000);
    expect(show).toHaveBeenLastCalledWith(false);
    notice.stop();
  } finally {
    vi.useRealTimers();
  }
});

test("incoming offer without any ICE event warns at the handshake timeout", async () => {
  const { serve } = await import("../src/online/transport");
  const { Hub } = await import("../src/online/hub");
  vi.useFakeTimers();
  try {
    const c = { open: false, on: vi.fn(), close: vi.fn() };
    const notify = vi.fn();
    serve(new Hub(), c as unknown as DataConnection, notify);
    vi.advanceTimersByTime(20000);
    expect(notify).toHaveBeenCalledWith(true);
    expect(c.close).toHaveBeenCalledOnce();
  } finally {
    vi.useRealTimers();
  }
});
