import { rank, choose } from "./engine.js";
import { tactics, offer, motifs } from "./tactics.js";
import { solve } from "./validate.js";
self.onmessage = ({ data }) => {
  const { ticket, fen, task, player, options: o, history, fallback } = data;
  const mine = fen.split(" ")[1] === player;
  let result,
    fish = false;
  if (task) result = solve(task, history);
  else if (mine && !fallback) {
    const mates = tactics(fen, "mate");
    const found = mates.length ? mates : tactics(fen, o.topic);
    if (found.length)
      result = {
        moves: found.map((x) => x.move),
        motif: found[0].id,
        opportunity: motifs[found[0].id],
      };
    else fish = true;
  } else {
    const list = rank(fen);
    const offered = !mine && offer(fen, list, o);
    result = { moves: [offered || choose(list, mine ? 3 : +o.level)] };
    fish = !mine && !offered && !fallback && o.level === "3";
  }
  self.postMessage({ fen, ticket, result, fish });
};
