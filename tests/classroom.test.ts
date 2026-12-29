import { expect, it } from "vitest";
import {
  Game,
  defaults,
  rules,
  task,
  type Settings,
  type Action,
  type RoomPolicy,
  seatLimits,
} from "../src/online/game";
import { incoming, roomSchema } from "../src/online/protocol";
import { Hub, type Message } from "../src/online/hub";
import { version as previousVersion } from "../src/pool/engine";
import { roomVersion as version } from "../src/online/hub";
import { decoder, sendSnapshot } from "../src/online/frames";

const profile = { name: "SternFuchs", icon: 1 };
for (const mode of Object.keys(rules) as Settings["mode"][]) {
  it(
    mode +
      " supports twelve seats, hidden answers, a shared result and rematch",
    () => {
      const game = new Game();
      const ids = Array.from({ length: 12 }, () => crypto.randomUUID());
      const act = (id: string, a: Action, t = 0) =>
        game.act(id, a, t, game.revision);
      ids.forEach((id) => expect(game.join(id, profile, 0)).toBeUndefined());
      expect(game.join(crypto.randomUUID(), profile, 0)).toBe(
        "Der Raum ist voll.",
      );
      act(ids[0], { type: "settings", value: { ...defaults, mode } });
      expect(game.settings.mode).toBe(mode);
      const all = (a: Action, t = 0) => ids.forEach((id) => act(id, a, t));
      all({ type: "ready" });
      act(ids[0], { type: "start" });
      game.tick(3000);
      for (let i = 0; i < 5; i++) {
        const target = task(game.tasks[i]).target;
        ids.forEach((id, j) => {
          const square =
            mode === "Team"
              ? (j + i) % 2 === 0
                ? target.slice(0, 2)
                : target.slice(3)
              : target;
          act(id, { type: "answer", square }, 3100);
          if (j === 10) {
            const s = game.view(3100);
            expect(s.players.filter((p) => p.answered)).toHaveLength(11);
            expect(
              s.players.every(
                (p) => !("pending" in p) && p.history.length === i,
              ),
            ).toBe(true);
          }
        });
        expect(game.phase).toBe("review");
        expect(
          incoming.safeParse({ state: game.view(3100), id: ids[0] }).success,
        ).toBe(true);
        all({ type: "next" }, 3100);
      }
      expect(game.phase).toBe("result");
      expect(
        game.players.every((p) => p.score === (mode === "Blitz" ? 20 : 15)),
      ).toBe(true);
      all({ type: "again" }, 3200);
      expect(game.phase).toBe("countdown");
    },
  );
}
for (const policy of ["public", "classroom"] as RoomPolicy[]) {
  it(
    policy +
      " enforces capacity, supports reconnect and reassembles large results",
    () => {
      const hub = new Hub(policy);
      const size = seatLimits[policy];
      const hellos = Array.from({ length: size }, () => ({
        version,
        profile,
        token: crypto.randomUUID(),
        code: "ABCDEF",
        create: false,
      }));
      let message: Message | undefined;
      const wire = {
        send: (m: Message) => {
          message = m;
        },
        close: () => {},
      };
      const seats = hellos.map((h) => hub.attach(h, wire)!);
      expect(hub.game.players).toHaveLength(size);
      expect(
        hub.attach({ ...hellos[0], token: crypto.randomUUID() }, wire),
      ).toBeUndefined();
      expect(message).toEqual({ error: "Der Raum ist voll." });
      seats.at(-1)!.drop();
      expect(hub.attach(hellos.at(-1)!, wire)).toBeDefined();
      expect(hub.game.view(Date.now()).paused).toBe(false);
      const state = hub.game.view(Date.now());
      state.phase = "result";
      state.round = 9;
      state.settings = { ...defaults, count: 10 };
      for (const p of state.players)
        p.history = Array.from({ length: 10 }, () => ({
          square: Array(64).fill("a1").join(" "),
          points: 0,
        }));
      const original = { id: state.players[0].id, state };
      let count = 0;
      const decode = decoder(
        (m) => {
          expect(m).toEqual(original);
          expect(roomSchema(policy).safeParse(m).success).toBe(true);
          expect(incoming.safeParse(m).success).toBe(policy === "public");
          count++;
        },
        () => {
          throw Error("bad frame");
        },
      );
      sendSnapshot(original, (packet) => {
        expect(Buffer.byteLength(JSON.stringify(packet))).toBeLessThan(16300);
        decode(packet);
      });
      expect(count).toBe(1);
    },
  );
}
it("rejects out-of-order and oversized fragments", () => {
  let errors = 0;
  const decode = decoder(
    () => {
      throw Error("unexpected state");
    },
    () => errors++,
  );
  decode({ part: 1, parts: 2, text: "x" });
  decode({ part: 0, parts: 999, text: "x" });
  decode({ part: 0, parts: 2, text: "x".repeat(3001) });
  expect(errors).toBe(3);
});

it("rejects older eight-seat clients before allocating any seat", () => {
  const hub = new Hub();
  let error = "";
  hub.attach(
    {
      version: previousVersion,
      profile,
      token: crypto.randomUUID(),
      create: false,
      code: "ABCDEF",
    },
    {
      close() {},
      send(m) {
        if ("error" in m) error = m.error;
      },
    },
  );
  expect(error).toContain("aktualisiert");
  expect(hub.game.players).toHaveLength(0);
});
