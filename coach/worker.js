import { rank, choose } from "./engine.js";
import { follow, tactics, offer, motifs } from "./tactics.js";
import { openingObjective, solve } from "./validate.js";
self.onmessage = ({ data }) => {
  const { ticket, fen, task, player, options: o, history, fallback } = data;
  const mine = fen.split(" ")[1] === player;
  let result,
    fish = false;
  if (task?.kind === "win") {
    if (mine) {
      result = solve(task, history);
      if (!result.proven && !fallback) fish = true;
    } else {
      const list = rank(fen);
      result = { moves: [choose(list, +o.level)] };
      fish = o.level === "3" && !fallback;
    }
  } else if (task) result = solve(task, history);
  else if (mine && o.mode === "opening") {
    const principle =
      history.length < +o.depth ? openingObjective(o.topic, fen) : [];
    const line = data.line || [];
    const moves = line.length ? line : principle;
    result = {
      principle,
      moves: moves.length ? moves : [choose(rank(fen), 3)],
    };
    fish = !moves.length && !fallback;
  } else if (mine && !fallback) {
    const mates = tactics(fen, "mate");
    const found = mates.length ? mates : tactics(fen, o.topic);
    if (found.length)
      result = {
        moves: found.map((x) => x.move),
        motif: found[0].id,
        targets: Object.fromEntries(
          found
            .filter((t) => ["fork", "skewer", "discovery"].includes(t.id))
            .map((t) => [t.move, t.target]),
        ),
        opportunity: motifs[found[0].id],
      };
    else fish = true;
  } else {
    const list = rank(fen);
    const offered = !mine && offer(fen, list, o);
    result = { moves: [offered || choose(list, mine ? 3 : +o.level)] };
    fish = !mine && !offered && !fallback && o.level === "3";
  }
  self.postMessage({
    fen,
    ticket,
    result,
    fish,
    continuations: data.square ? follow(fen, data.square) : [],
  });
};
