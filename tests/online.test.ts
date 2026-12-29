import { SQUARES } from "chess.js";
import { accepts } from "../src/pool/engine";
import { describe, it, expect } from "vitest";
import {
  Game,
  generateName,
  validName,
  leaderboard,
  defaults,
  rules,
  levels,
  newCode,
  validCode,
  minimum,
  task,
  deck,
  capacity,
  type Settings,
  type Action,
} from "../src/online/game";
import { Hub, roomVersion as version, type Message } from "../src/online/hub";
function wrong(game: Game) {
  const { e } = task(game.tasks[game.round]);
  return SQUARES.find((s) => !accepts(e, s))!;
}
const profile = { name: "Fuchs", icon: 0 };
function fixture(mode: Settings["mode"] = "Klassisch") {
  const game = new Game();
  const act = (id: string, a: Action, time = 0) =>
    game.act(id, a, time, game.revision);
  game.join("h", profile, 0);
  act("h", { type: "settings", value: { ...defaults, mode } });
  game.join("g", profile, 0);
  if (mode === "Turnier") game.join("third", profile, 0);
  const all = (a: Action, time = 0) =>
    game.players.forEach((p) => act(p.id, a, time));
  all({ type: "ready" });
  act("h", { type: "start" });
  expect(game.phase).toBe("countdown");
  game.tick(3000);
  return { game, act, all };
}
describe("Online quiz", () => {
  for (const mode of Object.keys(rules) as Settings["mode"][])
    it(mode + " scores and rematches", () => {
      const { game, act, all } = fixture(mode);
      expect(game.players).toHaveLength(minimum(mode));
      for (let i = 0; i < 5; i++) {
        const current = game.view(3000).current;
        game.players.forEach((p) =>
          act(
            p.id,
            {
              type: "answer",
              square:
                mode === "Team"
                  ? game.players.indexOf(p) % 2 === i % 2
                    ? task(current).target.slice(0, 2)
                    : task(current).target.slice(3)
                  : task(current).target,
            },
            3500,
          ),
        );
        expect(game.phase).toBe("review");
        all({ type: "next" }, 4000);
      }
      expect(game.phase).toBe("result");
      expect(game.players[0].score).toBe(mode === "Blitz" ? 20 : 15);
      if (mode === "Team") expect(game.goal).toBe(9);
      all({ type: "again" }, 5000);
      expect(game.phase).toBe("countdown");
      expect(game.players[0].history).toHaveLength(0);
    });
  it("keeps answers private and rejects duplicate or stale actions", () => {
    const { game, act, all } = fixture();
    const rev = game.revision;
    act(
      "h",
      {
        type: "answer",
        square: wrong(game),
      },
      3001,
    );
    expect(game.view(3001).players[0]).toMatchObject({
      answered: true,
      history: [],
      score: 0,
    });
    expect(JSON.stringify(game.view(3001))).not.toContain(
      JSON.stringify(wrong(game)),
    );
    act("h", { type: "answer", square: task(game.tasks[0]).target }, 3002);
    act(
      "g",
      {
        type: "answer",
        square: wrong(game),
      },
      3003,
    );
    expect(game.players[0].score).toBe(0);
    all({ type: "next" }, 3004);
    game.act(
      "g",
      {
        type: "answer",
        square: wrong(game),
      },
      3005,
      rev,
    );
    expect(game.view(3005).players[1].answered).toBe(false);
  });
  it("pauses a timed round, resumes then expires unanswered attempts", () => {
    const { game, act } = fixture("Blitz");
    game.offline("g", 4000);
    game.tick(40000);
    expect(game.phase).toBe("play");
    game.join("g", profile, 41000);
    expect(game.view(41000).remaining).toBe(29);
    act("h", { type: "answer", square: task(game.tasks[0]).target }, 66000);
    game.tick(70000);
    expect(game.players.map((p) => p.score)).toEqual([1, 0]);
    expect(game.phase).toBe("review");
    game.offline("h", 71000);
    game.tick(370999);
    expect(game.phase).toBe("review");
    game.tick(371000);
    expect(game.phase).toBe("closed");
  });
  it("ends survival at zero hearts", () => {
    const { game, all } = fixture("Überleben");
    for (let i = 0; i < 3; i++) {
      all(
        {
          type: "answer",
          square: wrong(game),
        },
        3500,
      );
      all({ type: "next" }, 3501);
    }
    expect(game.phase).toBe("result");
    expect(game.players[0].hearts).toBe(0);
  });
  it("limits seats and restricts settings to the host", () => {
    const g = new Game();
    g.join("host", profile, 0);
    g.join("other", profile, 0);
    expect(capacity("Klassisch")).toBe(12);
    const a: Action = {
      type: "settings",
      value: { ...defaults, mode: "Turnier" },
    };
    g.act("other", a, 0, g.revision);
    expect(g.settings.mode).toBe("Klassisch");
    g.act("host", a, 0, g.revision);
    for (let i = 2; i < capacity("Turnier"); i++) g.join(String(i), profile, 0);
    expect(new Set(g.players.map((p) => p.name)).size).toBe(12);
    expect(g.join("last", profile, 0)).toBeTruthy();
  });
  it("shares ten different families in every topic", () => {
    for (const level of Object.keys(levels) as Settings["level"][]) {
      const v = deck({ ...defaults, count: 10, level });
      expect(new Set(v.map((t) => task(t).e.family)).size).toBe(10);
    }
  });
  it("reconnects one seat without disclosing tokens or accepting replaced sockets", () => {
    const hub = new Hub(),
      messages: Message[] = [];
    const h = {
      code: newCode(),
      profile,
      token: crypto.randomUUID(),
      create: true,
      version,
    };
    expect(validCode(h.code)).toBe(true);
    const wire = () => ({
      send: (m: Message) => messages.push(m),
      close: () => {},
    });
    const first = hub.attach(h, wire())!;
    const second = hub.attach(h, wire())!;
    first.drop();
    first.receive({ revision: 0, action: { type: "ready" } });
    expect(hub.game.players[0].ready).toBe(false);
    second.receive({ revision: 0, action: { type: "ready" } });
    expect(hub.game.players[0].ready).toBe(true);
    expect(JSON.stringify(messages)).not.toContain(h.token);
  });
});

it("tracks the grace period independently for each disconnected player", () => {
  const { game } = fixture("Turnier");
  game.offline("g", 4000);
  game.offline("third", 93000);
  game.tick(303999);
  expect(game.players).toHaveLength(3);
  game.tick(304000);
  expect(game.players.map((p) => p.id)).toEqual(["h", "third"]);
  expect(game.view(304000).paused).toBe(true);
  game.join("third", profile, 305000);
  expect(game.view(305000).paused).toBe(false);
});
it("tells a displaced browser to stop reconnecting", () => {
  const hub = new Hub(),
    messages: Message[] = [];
  const h = {
    code: newCode(),
    profile,
    token: crypto.randomUUID(),
    create: true,
    version,
  };
  hub.attach(h, { send: (m) => messages.push(m), close: () => {} });
  hub.attach(h, { send: () => {}, close: () => {} });
  expect(messages.at(-1)).toMatchObject({
    error: expect.stringContaining("anderen Tab"),
  });
});
it("rejects incomplete or malformed snapshots", async () => {
  const { incoming } = await import("../src/online/protocol");
  const { game } = fixture();
  const id = crypto.randomUUID();
  const state = game.view(3000);
  state.players.forEach((p) => (p.id = crypto.randomUUID()));
  state.players[0].id = id;
  expect(incoming.safeParse({ id, state }).success).toBe(true);
  expect(incoming.safeParse({ id: crypto.randomUUID(), state }).success).toBe(
    false,
  );
  expect(
    incoming.safeParse({ id, state: { ...state, phase: "review" } }).success,
  ).toBe(false);
  expect(
    incoming.safeParse({ id, state: { ...state, current: { index: 99 } } })
      .success,
  ).toBe(false);
});
it("checks names at join and keeps duplicates distinct within the limit", () => {
  const g = new Game();
  expect(validName(generateName())).toBe(true);
  for (const name of ["", "123", "A\nB", "a@b", "A".repeat(17)])
    expect(g.join("h", { ...profile, name }, 0)).toBeTruthy();
  const name = "Schachkönigin123";
  g.join("h", { ...profile, name }, 0);
  g.join("g", { ...profile, name: name.toLowerCase() }, 0);
  expect(g.players[1].name.endsWith(" 2")).toBe(true);
  expect(validName(g.players[1].name)).toBe(true);
});
it("ranks scores, shares ties and keeps the original seat order", () => {
  const { game } = fixture("Turnier");
  game.players[1].score = 5;
  game.players[2].score = 5;
  expect(
    leaderboard(game.view(3000)).map((r) => [r.place, r.player.id]),
  ).toEqual([
    [1, "g"],
    [1, "third"],
    [3, "h"],
  ]);
  expect(game.players[0].id).toBe("h");
  const survival = fixture("Überleben").game;
  survival.players[0].score = 8;
  survival.players[0].hearts = 1;
  expect(leaderboard(survival.view(3000))[0].player.id).toBe("g");
});

it("keeps the same clock and seat after a four-minute network break", () => {
  const { game } = fixture("Blitz");
  game.offline("g", 4000);
  game.tick(244000);
  expect(game.view(244000).paused).toBe(true);
  game.join("g", profile, 244000);
  expect(game.view(244000)).toMatchObject({ paused: false, remaining: 29 });
  expect(game.players.map((p) => p.id)).toEqual(["h", "g"]);
});
