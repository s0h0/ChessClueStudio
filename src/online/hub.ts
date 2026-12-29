import {
  Game,
  validProfile,
  type RoomPolicy,
  type Profile,
  type Action,
  type Snapshot,
} from "./game.ts";
import { version } from "../pool/engine.ts";
// Separate the room wire format from the exercise fingerprint. Pre-12 clients
// cannot reassemble large snapshots. Revision 4 requires heartbeat support.
export const roomVersion = "rooms-4/" + version;
export const mismatch = "Andere Aufgabenversion. Bitte aktualisiert das Spiel.";
export type Hello = {
  version: string;
  profile: Profile;
  token: string;
  code: string;
  create: boolean;
};
export type Message = { error: string } | { state: Snapshot; id: string };
export type Command = { action: Action; revision: number };
export type Wire = { send: (m: Message) => void; close: () => void };
export class Hub {
  readonly game: Game;
  constructor(policy: RoomPolicy = "public") {
    this.game = new Game(policy);
  }
  private seats = new Map<string, { token: string; wire?: Wire }>();
  private previous = "";
  attach(h: Hello, w: Wire) {
    if (
      !h ||
      !validProfile(h.profile) ||
      typeof h.token !== "string" ||
      !/^[-a-f0-9]{36}$/.test(h.token)
    )
      return;
    if (h.version !== roomVersion) {
      w.send({ error: mismatch });
      return;
    }
    const existing = [...this.seats].find(([, s]) => s.token === h.token);
    const id = existing?.[0] ?? crypto.randomUUID();
    const error = this.game.join(id, h.profile, Date.now());
    if (error) {
      w.send({ error });
      return;
    }
    const old = existing?.[1].wire;
    this.seats.set(id, { wire: w, token: h.token });
    old?.send({ error: "Dein Platz ist jetzt in einem anderen Tab geöffnet." });
    old?.close();
    this.flush(true);
    return {
      receive: (m: Command) => {
        if (this.seats.get(id)?.wire !== w || !m) return;
        this.game.act(id, m.action, Date.now(), m.revision);
        this.flush();
      },
      drop: () => {
        const seat = this.seats.get(id);
        if (seat?.wire !== w) return;
        seat.wire = undefined;
        this.game.offline(id, Date.now());
        this.flush();
      },
    };
  }
  flush(force = false) {
    const now = Date.now();
    this.game.tick(now);
    const state = this.game.view(now),
      value = JSON.stringify(state);
    if (!force && this.previous === value) return;
    this.previous = value;
    const present = new Set(state.players.map((p) => p.id));
    for (const [id, s] of this.seats) {
      if (!present.has(id)) {
        this.seats.delete(id);
        s.wire?.close();
        continue;
      }
      s.wire?.send({ state, id });
    }
  }
}
