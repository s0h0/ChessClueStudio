import {
  betaPool,
  available,
  capacityFor,
  accepts,
  example,
  validResponse,
  draw,
  version,
} from "../pool/engine.ts";

const animals = [
  "Fuchs",
  "Luchs",
  "Otter",
  "Koala",
  "Falke",
  "Panda",
  "Tiger",
  "Biber",
  "Delfin",
  "Igel",
  "Kobra",
  "Wolf",
];
export const icons = ["🦄", "🐉", "🐙", "🐢", "🦊", "🐼", "🦋", "🦁"];
export const rules = {
  Klassisch: "Wer die meisten Punkte sammelt, gewinnt.",
  Blitz: "Richtig in der ersten Hälfte der Zeit? Du bekommst einen Extrapunkt.",
  Team: "Schafft gemeinsam mindestens 60 % aller Punkte!",
  Überleben:
    "Drei Herzen. Bei Fehler oder Zeitablauf geht eines verloren. Bei null ist Schluss. Herzen zählen vor Punkten.",
  Turnier:
    "Alle spielen gleichzeitig. Die meisten Punkte gewinnen. Gleiche Punkte teilen den Platz.",
  Training: "Holt euch Tipps und besprecht jede Lösung ohne Zeitdruck.",
};
export const levels = {
  Gemischt: true,
  Grundlagen: true,
  Taktik: true,
  Entdecken: true,
  Wissen: true,
};
export type Settings = {
  mode: keyof typeof rules;
  level: keyof typeof levels;
  count: number;
  seconds: number;
};
export const defaults: Settings = {
  mode: "Klassisch",
  level: "Gemischt",
  count: 5,
  seconds: 0,
};
// Shared by the room clock, connecting clients and the visible wait messages.
export const roomSetupMs = 3 * 60_000;
export const seatRecoveryMs = 5 * 60_000;

export const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const validCode = (code: string) =>
  code.length === 6 && [...code].every((c) => alphabet.includes(c));
export const newCode = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (x) => alphabet[x % 32],
  ).join("");
export const nameLimit = 16;
export function generateName() {
  const prefixes = [
    "Blitz",
    "Mond",
    "Stern",
    "Zauber",
    "Wolken",
    "Sonnen",
    "Schach",
    "Turbo",
  ];
  const random = (items: string[]) =>
    items[Math.floor(Math.random() * items.length)];
  return random(prefixes) + random(animals);
}
export function validName(name: unknown): name is string {
  return (
    typeof name === "string" &&
    name.length <= nameLimit &&
    name === name.normalize("NFC") &&
    /^[\p{L}][\p{L}0-9]*(?:[ -][\p{L}0-9]+)*$/u.test(name)
  );
}
export type Profile = { name: string; icon: number };
export const validProfile = (p: Profile) =>
  p && validName(p.name) && Number.isInteger(p.icon) && !!icons[p.icon];
export type Action =
  | { type: "ready" | "start" | "next" | "again" | "leave" }
  | { type: "settings"; value: Settings }
  | { type: "answer"; square: string };
type Result = { exercise?: string; square: string; points: number };
type Player = Profile & {
  id: string;
  online: boolean;
  ready: boolean;
  score: number;
  hearts: number;
  history: Result[];
  pending?: Result;
};
type Task = { index: number; id: string; version: string };
export const catalogue = new Map(betaPool.map((e) => [e.card.id, e]));
export const task = (t: Task) => {
  const e = catalogue.get(t.id)!;
  return { e, target: example(e) };
};
export type Phase =
  "lobby" | "countdown" | "play" | "review" | "result" | "closed";
export type Snapshot = {
  players: (Omit<Player, "pending"> & { answered: boolean })[];
  phase: Phase;
  settings: Settings;
  round: number;
  current: Task;
  remaining: number;
  paused: boolean;
  goal: number;
  notice: string;
  revision: number;
};
// The room authority selects a policy. Guests cannot set it through settings.
export const seatLimits = { public: 12, classroom: 30 } as const;
export type RoomPolicy = keyof typeof seatLimits;
export function capacity(
  _mode: Settings["mode"],
  policy: RoomPolicy = "public",
) {
  return seatLimits[policy];
}
export const minimum = (mode: Settings["mode"]) => (mode === "Turnier" ? 3 : 2);
export const rank = (s: Settings, p: Player) =>
  p.score + (s.mode === "Überleben" ? 100 * p.hearts : 0);
export function leaderboard(s: Snapshot) {
  const sorted = [...s.players].sort(
    (a, b) => rank(s.settings, b) - rank(s.settings, a),
  );
  return sorted.map((player) => ({
    player,
    place:
      1 +
      sorted.findIndex(
        (other) => rank(s.settings, other) === rank(s.settings, player),
      ),
    correct: player.history.filter((r) => r.points > 0).length,
  }));
}

function choices(s: Settings) {
  const theme =
    s.mode === "Team" && s.level === "Gemischt" ? "Partner" : s.level;
  return available(theme).filter(
    (e) => s.mode !== "Team" || theme === "Partner" || e.format !== "team",
  );
}
export function enough(s: Settings) {
  return capacityFor(choices(s)) >= s.count;
}
export function deck(s: Settings, previous: Task[] = []): Task[] {
  const selected = draw(
    s.level,
    s.count,
    previous.map((t) => task(t).e),
    Math.random,
    choices(s),
  );
  return selected.map((e, i) => ({ index: i % 5, id: e.card.id, version }));
}
export function teamRole(s: Snapshot, id: string) {
  if (s.settings.mode !== "Team" || task(s.current).e.format !== "team") return;
  return (s.players.findIndex((p) => p.id === id) + s.round) % 2 === 0
    ? "attack"
    : "defence";
}
export class Game {
  constructor(private readonly policy: RoomPolicy = "public") {}
  players: Player[] = [];
  settings = { ...defaults };
  phase: Phase = "lobby";
  tasks = enough(this.settings) ? deck(this.settings) : [];
  round = 0;
  deadline = 0;
  private offlineSince = new Map<string, number>();
  pausedAt: number | null = null;
  notice = "";
  revision = 0;
  get active() {
    return this.phase !== "lobby" && this.phase !== "closed";
  }
  get goal() {
    return Math.ceil(
      this.tasks.reduce((n, t) => n + t.index + 1, 0) *
        (this.settings.mode === "Team" && this.settings.level === "Gemischt"
          ? 1
          : this.players.length) *
        0.6,
    );
  }
  join(id: string, p: Profile, now: number) {
    this.tick(now);
    if (this.phase === "closed") return "Dieser Raum ist geschlossen.";
    const old = this.players.find((x) => x.id === id);
    if (old) {
      this.offlineSince.delete(id);
      old.online = true;
      this.resume(now);
      return;
    }
    if (this.active)
      return "Die Partie läuft schon. Warte auf die nächste Einladung.";
    if (this.players.length >= capacity(this.settings.mode, this.policy))
      return "Der Raum ist voll.";
    if (!validProfile(p)) return "Wähle ein Bild und einen Namen.";
    let name = p.name;
    for (
      let n = 2;
      this.players.some((x) => x.name.toLowerCase() === name.toLowerCase());
      n++
    ) {
      const suffix = " " + n;
      const base = p.name
        .slice(0, nameLimit - suffix.length)
        .replace(/[- \uD800-\uDBFF]+$/u, "");
      name = base + suffix;
    }
    this.players.push({
      id,
      name,
      icon: p.icon,
      online: true,
      ready: false,
      history: [],
      score: 0,
      hearts: 3,
    });
  }
  offline(id: string, now: number) {
    const p = this.players.find((x) => x.id === id);
    if (!p || !p.online) return;
    this.offlineSince.set(id, now);
    p.online = false;
    if (this.phase === "lobby") p.ready = false;
    this.pausedAt ??= now;
  }
  private resume(now: number) {
    if (this.pausedAt !== null && this.players.every((p) => p.online)) {
      if (this.deadline) this.deadline += now - this.pausedAt;
      this.pausedAt = null;
    }
  }
  private remove(id: string, now: number) {
    this.offlineSince.delete(id);
    const wasHost = this.players[0]?.id === id;
    this.players = this.players.filter((p) => p.id !== id);
    if (wasHost) {
      this.offlineSince.clear();
      this.phase = "closed";
      this.revision++;
      return;
    }
    if (this.active) {
      this.notice = "Jemand hat die Partie verlassen. Ihr könnt neu starten.";
      this.reset();
    }
    this.resume(now);
  }
  private reset() {
    this.phase = "lobby";
    this.deadline = 0;
    this.round = 0;
    this.revision++;
    for (const p of this.players)
      Object.assign(p, {
        ready: false,
        score: 0,
        hearts: 3,
        pending: undefined,
        history: [],
      });
  }
  private start(now: number) {
    this.reset();
    this.notice = "";
    this.tasks = deck(this.settings, this.tasks);
    this.phase = "countdown";
    this.deadline = now + 3000;
  }
  private play(now: number) {
    this.phase = "play";
    this.revision++;
    this.deadline = this.settings.seconds
      ? now + this.settings.seconds * 1000
      : 0;
    this.players.forEach((p) => (p.ready = false));
  }
  private review() {
    this.phase = "review";
    this.revision++;
    this.deadline = 0;
    const exercise = task(this.tasks[this.round]).e;
    const joint = this.settings.mode === "Team" && exercise.format === "team";
    const solved =
      joint &&
      this.players.every(
        (p, i) =>
          p.pending &&
          exercise.solutions.some(
            (a) =>
              ((i + this.round) % 2 === 0 ? a.slice(0, 2) : a.slice(3)) ===
              p.pending!.square,
          ),
      );
    for (const p of this.players) {
      if (joint && p.pending)
        p.pending.points = solved ? this.tasks[this.round].index + 1 : 0;
      const r = p.pending ?? { square: "", points: 0 };
      p.history.push({ ...r, exercise: exercise.card.id });
      p.score += r.points;
      if (!r.points && this.settings.mode === "Überleben") p.hearts--;
      p.pending = undefined;
      p.ready = false;
    }
  }
  tick(now: number) {
    if (this.phase === "closed") return;
    if (this.pausedAt !== null) {
      for (const [id, since] of this.offlineSince) {
        if (now - since >= seatRecoveryMs) this.remove(id, now);
      }
      return;
    }
    if (this.deadline && now >= this.deadline) {
      if (this.phase === "countdown") this.play(now);
      else if (this.phase === "play") this.review();
    }
  }
  act(id: string, a: Action, now: number, revision: number) {
    this.tick(now);
    const p = this.players.find((x) => x.id === id);
    if (!p?.online || !a || this.phase === "closed") return;
    if (a.type === "leave") {
      this.remove(id, now);
      return;
    }
    if (revision !== this.revision || this.pausedAt !== null) return;
    const host = p === this.players[0],
      all = () => this.players.every((x) => x.ready && x.online);
    if (this.phase === "lobby") {
      if (a.type === "settings" && host) {
        const v = a.value;
        if (
          !v ||
          typeof v.mode !== "string" ||
          typeof v.level !== "string" ||
          !Object.hasOwn(rules, v.mode) ||
          !Object.hasOwn(levels, v.level) ||
          ![5, 10].includes(v.count) ||
          ![0, 15, 30, 60].includes(v.seconds) ||
          capacity(v.mode, this.policy) < this.players.length
        )
          return;
        const { mode, level, count, seconds } = v;
        this.settings = {
          mode,
          level,
          count,
          seconds:
            mode === "Training"
              ? 0
              : mode === "Blitz" && !seconds
                ? 30
                : seconds,
        };
        this.reset();
      } else if (a.type === "ready") p.ready = !p.ready;
      else if (
        a.type === "start" &&
        host &&
        enough(this.settings) &&
        all() &&
        this.players.length >= minimum(this.settings.mode)
      )
        this.start(now);
    } else if (
      this.phase === "play" &&
      a.type === "answer" &&
      !p.pending &&
      validResponse(task(this.tasks[this.round]).e, a.square)
    ) {
      const t = this.tasks[this.round],
        fast =
          this.settings.mode === "Blitz" &&
          this.deadline - now >= this.settings.seconds * 500;
      p.pending = {
        square: a.square,
        points: accepts(task(t).e, a.square) ? t.index + 1 + Number(fast) : 0,
      };
      if (this.players.every((x) => x.pending)) this.review();
    } else if (this.phase === "review" && a.type === "next") {
      p.ready = true;
      if (all()) {
        if (
          this.round + 1 === this.settings.count ||
          this.players.some((x) => !x.hearts)
        ) {
          this.phase = "result";
          this.revision++;
          this.players.forEach((x) => (x.ready = false));
        } else {
          this.round++;
          this.play(now);
        }
      }
    } else if (this.phase === "result" && a.type === "again") {
      p.ready = true;
      if (all()) this.start(now);
    }
  }
  view(now: number): Snapshot {
    return {
      players: this.players.map(({ pending, ...p }) => ({
        ...p,
        history: [...p.history],
        answered: !!pending,
      })),
      phase: this.phase,
      round: this.round,
      settings: this.settings,
      current: this.tasks[this.round] ?? {
        index: 0,
        version,
        id: "unavailable",
      },
      remaining: Math.max(
        0,
        Math.ceil((this.deadline - (this.pausedAt ?? now)) / 1000),
      ),
      paused: this.pausedAt !== null,
      goal: this.goal,
      notice: this.notice,
      revision: this.revision,
    };
  }
}
