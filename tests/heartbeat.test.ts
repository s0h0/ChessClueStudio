import { expect, it, vi } from "vitest";
import { heartbeat } from "../src/online/heartbeat";
it("checks one round trip, retries on wake and detects a silent channel", () => {
  vi.useFakeTimers();
  try {
    const send = vi.fn(),
      ok = vi.fn(),
      lost = vi.fn();
    const h = heartbeat(send, ok, lost);
    h.ping();
    h.ping();
    expect(send).toHaveBeenCalledTimes(1);
    h.pong();
    h.pong();
    expect(ok).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(8000);
    expect(send).toHaveBeenCalledTimes(2);
    h.pong();
    h.ping();
    vi.advanceTimersByTime(12000);
    expect(lost).toHaveBeenCalledTimes(1);
    h.pong();
    h.ping();
    expect(send).toHaveBeenCalledTimes(3);
    const next = heartbeat(send, ok, lost);
    next.ping();
    next.stop();
    vi.advanceTimersByTime(90000);
    expect(lost).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
  }
});
