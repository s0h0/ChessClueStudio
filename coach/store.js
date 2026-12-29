import { motifs } from "./tactics.js";
import { Chess } from "chess.js";
import { paths, lesson } from "./lessons.js";
const prefix = "chessclue.coach.v1.";
function read(key) {
  try {
    const raw = localStorage.getItem(prefix + key);
    return raw && raw.length < 64000 ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function write(key, data) {
  try {
    if (data) localStorage.setItem(prefix + key, JSON.stringify(data));
    else localStorage.removeItem(prefix + key);
  } catch {
    document.querySelector("#notice").textContent =
      "Speichern ist auf diesem Gerät nicht möglich.";
  }
}
export function records() {
  const list = read("history");
  return Array.isArray(list)
    ? list.filter((s) => typeof s === "string").slice(0, 40)
    : [];
}
export function save(state, key = "active") {
  const {
    game,
    options,
    player,
    help,
    errors,
    elapsed,
    miss,
    idea,
    moment,
    motif,
    practice,
  } = state;
  const moves = game.history({ verbose: true });
  write(key, {
    options,
    player,
    help,
    errors,
    elapsed,
    miss,
    idea,
    moment,
    motif,
    practice,
    root: moves[0]?.before || game.fen(),
    moves: moves.map((m) => m.lan),
  });
}
export function restore(key = "active") {
  try {
    const {
      options,
      player,
      help,
      errors,
      elapsed,
      miss,
      idea,
      moment,
      motif,
      root,
      moves,
      practice,
    } = read(key);
    if (
      !["w", "b"].includes(player) ||
      !paths[options.mode].includes(options.topic) ||
      !Array.isArray(moves) ||
      moves.length > 600
    )
      return null;
    for (const [id, values] of Object.entries({
      stage: ["0", "1", "2", "3"],
      level: ["1", "2", "3"],
      help: ["manual", "off"],
      motion: ["0", "1"],
      speech: ["0", "1"],
      clock: ["0", "1"],
      length: ["0", "10", "20"],
      pace: ["800", "100", "2500"],
      pause: ["0", "3000", "7000"],
      frequency: ["0", "1", "3"],
    }))
      if (!values.includes(options[id])) return null;
    if (
      ![help, errors, elapsed].every((v) => Number.isSafeInteger(v) && v >= 0)
    )
      return null;
    if (
      ![idea, miss, moment, practice].every(
        (v) => v == null || (typeof v === "string" && v.length < 1000),
      )
    )
      return null;
    if (
      moment &&
      (!Object.hasOwn(motifs, motif) || new Chess(moment).turn() !== player)
    )
      return null;
    const task = lesson(options, player);
    if (
      practice &&
      (!task ||
        !Object.hasOwn(motifs, task.kind) ||
        new Chess(practice).turn() !== player)
    )
      return null;
    if (task && (moves.length > 4 || new Chess(root).turn() !== player))
      return null;
    if (practice && task) task.fen = new Chess(practice).fen();
    if (task && root !== task.fen) return null;
    const game = new Chess(root);
    for (const m of moves) {
      if (
        typeof m !== "string" ||
        !/^([a-h][1-8]){2}[qrbn]?$/.test(m) ||
        game.isGameOver()
      )
        return null;
      game.move(m);
    }
    return {
      options,
      player,
      game,
      task,
      help,
      errors,
      elapsed,
      miss,
      idea,
      moment,
      motif,
      practice,
    };
  } catch {
    return null;
  }
}
export function missed() {
  return restore("miss");
}
export function archive(state, text) {
  write("history", [text, ...records()].slice(0, 40));
  write("active", null);
  if (state.task && state.errors) {
    save(
      {
        ...state,
        game: new Chess(state.task.fen),
        help: 1,
        errors: 0,
        elapsed: 0,
        idea: null,
        miss: null,
      },
      "miss",
    );
  } else if (state.moment && state.motif) {
    const options = {
      ...state.options,
      mode: "tactics",
      topic: state.motif,
      stage: "1",
    };
    save(
      {
        ...state,
        options,
        practice: state.moment,
        game: new Chess(state.moment),
        help: 1,
        elapsed: 0,
        idea: null,
        miss: null,
        moment: null,
      },
      "miss",
    );
  }
}
