import { expect, it, vi } from "vitest";
import { Game } from "../src/online/game";
it("ends retries five minutes after loss even when new sockets keep failing", async () => {
  vi.useFakeTimers();
  vi.stubEnv("VITE_ROOM_SERVER", "ws://127.0.0.1/rooms");
  const peer = crypto.randomUUID();
  const game = new Game();
  const profile = { icon: 1, name: "Otter" };
  game.join(peer, profile, 0);
  let count = 0;
  class TestSocket {
    onmessage?: (e: { data: string }) => void;
    onclose?: () => void;
    constructor() {
      const first = ++count === 1;
      setTimeout(() => {
        if (first)
          this.onmessage?.({
            data: JSON.stringify({ id: peer, state: game.view(0) }),
          });
        this.onclose?.();
      }, 1);
    }
    close() {}
  }
  vi.stubGlobal("WebSocket", TestSocket);
  try {
    const { connectRoom } = await import("../src/online/transport");
    const update = vi.fn();
    const link = connectRoom(
      { profile, token: crypto.randomUUID(), create: false, code: "ABCDEF" },
      update,
      vi.fn(),
    );
    vi.advanceTimersByTime(299999);
    expect(count).toBeGreaterThan(3);
    expect(update).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(10);
    expect(update).toHaveBeenLastCalledWith({
      error: expect.stringContaining("abgelaufen"),
    });
    const attempts = count;
    vi.advanceTimersByTime(20000);
    expect(count).toBe(attempts);
    link.close();
  } finally {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  }
});

it.each([true, false])(
  "allows three minutes for setup despite fast failures (host %s)",
  async (create) => {
    vi.useFakeTimers();
    vi.stubEnv("VITE_ROOM_SERVER", "ws://127.0.0.1/rooms");
    let count = 0;
    vi.stubGlobal(
      "WebSocket",
      class {
        onclose?: () => void;
        constructor() {
          count++;
          setTimeout(() => this.onclose?.(), 1);
        }
        close() {}
      },
    );
    try {
      const { connectRoom } = await import("../src/online/transport");
      const update = vi.fn();
      const link = connectRoom(
        {
          profile: { icon: 1, name: "Otter" },
          token: crypto.randomUUID(),
          create,
          code: "ABCDEF",
        },
        update,
        vi.fn(),
      );
      vi.advanceTimersByTime(179999);
      expect(count).toBeGreaterThan(24);
      expect(update).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(update).toHaveBeenCalledWith({ error: expect.any(String) });
      const attempts = count;
      vi.advanceTimersByTime(30000);
      expect(count).toBe(attempts);
      link.close();
    } finally {
      vi.useRealTimers();
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  },
);
