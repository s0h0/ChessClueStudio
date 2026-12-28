import { Chess } from "chess.js";
import { squares, type Card } from "../model.ts";
import { nameAt, position } from "../learning/catalogue.ts";
export function expected(c: Card): string[] {
  const l = c.learning,
    b = c.front[0],
    cells = b && squares(b.fen);
  if (!l || !cells) return [];
  const find = (piece: string) =>
    [...cells].flatMap((p, i) => (p === piece ? [i] : []));
  const enemy = [...cells].flatMap((p, i) => (/[a-z]/.test(p) ? [i] : []));
  const [n] = find(l.cue);
  switch (l.rule) {
    case "coordinate":
      return [l.cue];
    case "direction": {
      const [offset, count] = l.cue.split(" ").map(Number);
      const start = position(b.marks[0]?.from || "");
      const end = start + offset * count;
      if (
        ![1, 8].includes(Math.abs(offset)) ||
        ![1, 2].includes(count) ||
        end < 0 ||
        end > 63 ||
        (Math.abs(offset) === 1 &&
          Math.floor(start / 8) !== Math.floor(end / 8))
      )
        return [];
      return [nameAt(end)];
    }
    case "identify":
      return find(l.cue).map(nameAt);
    case "check":
      return new Chess(b.fen)
        .moves({ verbose: true })
        .filter((m) => m.piece === l.cue.toLowerCase())
        .map((m) => m.to);
    case "capture":
      return enemy
        .filter((i) => {
          if (l.cue === "P")
            return (
              Math.floor(i / 8) === Math.floor(n / 8) - 1 &&
              Math.abs((i % 8) - (n % 8)) === 1
            );
          if (
            l.cue !== "R" ||
            (i % 8 !== n % 8 && Math.floor(i / 8) !== Math.floor(n / 8))
          )
            return false;
          const step = Math.sign(i - n) * (i % 8 === n % 8 ? 8 : 1);
          for (let j = n + step; j !== i; j += step)
            if (cells[j] !== ".") return false;
          return true;
        })
        .map(nameAt);
    case "attack":
      return enemy.filter((i) => jump(n, i)).map(nameAt);
    case "fork":
      return [...cells].flatMap((p, i) =>
        p === "." && jump(n, i) && enemy.filter((j) => jump(i, j)).length === 2
          ? [nameAt(i)]
          : [],
      );
  }
}
function jump(i: number, j: number) {
  return (
    Math.abs(((i % 8) - (j % 8)) * (Math.floor(i / 8) - Math.floor(j / 8))) ===
    2
  );
}
export function correct(c: Card, selected: string[]) {
  const l = c.learning!;
  return l.response === "one"
    ? selected.length === 1 && l.accepted.includes(selected[0])
    : selected.length === l.accepted.length &&
        l.accepted.every((s) => selected.includes(s));
}
