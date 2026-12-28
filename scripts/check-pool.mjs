import { Chess, SQUARES } from "chess.js";
import assert from "node:assert/strict";
import { pool, sets, single, full } from "../src/pool/catalogue.ts";
import {
  betaDigest,
  version,
  example,
  accepts,
  validResponse,
  draw,
} from "../src/pool/engine.ts";
import { parse, empty } from "../src/model.ts";

const path = (m) => m.from + " " + m.to;
const sorted = (a) => [...a].sort();
const jump = (a, b) =>
  Math.abs((a.charCodeAt(0) - b.charCodeAt(0)) * (a[1] - b[1])) === 2;
function legal(e) {
  const b = new Chess(e.card.front[0].fen);
  const moves = b.moves({ verbose: true });
  const answers = [];
  const checks = () =>
    b.moves({ verbose: true }).filter((m) => m.san.endsWith("#"));
  switch (e.format) {
    case "status":
      return [
        b.isCheckmate()
          ? "mate"
          : b.isStalemate()
            ? "stale"
            : b.isCheck()
              ? "check"
              : "free",
      ];
    case "danger": {
      const k = e.cue;
      return [
        SQUARES.filter(
          (s) =>
            Math.max(
              Math.abs(s.charCodeAt(0) - k.charCodeAt(0)),
              Math.abs(s[1] - k[1]),
            ) === 1 && !moves.some((m) => m.to === s),
        )
          .sort()
          .join(" "),
      ];
    }
    case "pin": {
      const king = b.findPiece({ color: "w", type: "k" })[0];
      for (const s of SQUARES)
        if (b.get(s)?.color === "w" && s !== king) {
          const p = b.remove(s);
          if (b.isAttacked(king, "b")) answers.push(s);
          b.put(p, s);
        }
      return answers;
    }
    case "team":
    case "save":
      assert(b.isCheck());
      return moves
        .filter((m) => m.piece !== "k")
        .map((m) =>
          e.format === "team"
            ? b.attackers(b.findPiece({ color: "w", type: "k" })[0], "b")[0] +
              " " +
              path(m)
            : m.to,
        );
    case "move":
      return moves.filter((m) => m.piece !== "k" && m.captured).map(path);
    case "mate":
      return checks().map(path);
    case "promote":
      return moves.filter((m) => m.promotion === "q").map(path);
    case "develop":
      return moves
        .filter(
          (m) =>
            ["b1", "g1"].includes(m.from) &&
            m.piece === "n" &&
            !m.captured &&
            ["d4", "d5", "e4", "e5"].some((s) => jump(m.to, s)),
        )
        .map(path);
    case "safe":
      return moves
        .filter(
          (m) => m.from === e.cue && !new Chess(m.after).isAttacked(m.to, "b"),
        )
        .map((m) => m.to);
    case "two":
      assert(!checks().length);
      for (const m of moves) {
        const defences = new Chess(m.after).moves({ verbose: true });
        const wins = [];
        for (const d of defences) {
          const mates = new Chess(d.after)
            .moves({ verbose: true })
            .filter((x) => x.san.endsWith("#"));
          if (!mates.length) {
            wins.length = 0;
            break;
          }
          wins.push(...mates.map((x) => [m, d, x].map(path).join(" ")));
        }
        answers.push(...wins);
      }
      return answers;
    default:
      throw Error(e.format);
  }
}
function geometry(e) {
  const b = new Chess(e.card.front[0].fen, { skipValidation: true });
  const find = (p) => SQUARES.find((s) => b.get(s)?.type === p);
  const a = e.cue;
  switch (e.format) {
    case "locate":
      assert(
        e.card.question.de.includes(e.solutions[0]) &&
          e.card.question.en.includes(e.solutions[0]),
      );
      return e.solutions;
    case "identify":
      return [find(a.toLowerCase())];
    case "detect":
      assert(
        b.isAttacked(find("k"), b.get(find("k")).color === "w" ? "b" : "w"),
      );
      return [
        SQUARES.filter((s) => b.get(s))
          .sort()
          .join(" "),
      ];
    case "compare":
    case "memory": {
      const next = new Chess(e.card.front[1].fen, { skipValidation: true });
      const start = SQUARES.find((s) => b.get(s) && !next.get(s)),
        end = SQUARES.find((s) => !b.get(s) && next.get(s));
      const p = b.get(start);
      if (e.format === "memory")
        return [
          (p.color === "b" ? p.type : p.type.toUpperCase()) + " " + start,
        ];
      assert.deepEqual(next.get(end), p);
      assert(b.attackers(end, "w").includes(start));
      return [start + " " + end];
    }
    case "count":
    case "reach":
    case "arrow":
    case "attack": {
      const targets = SQUARES.filter(
        (s) => b.get(s)?.color !== "w" && b.attackers(s, "w").includes(a),
      );
      const enemies = targets.filter((s) => b.get(s));
      if (e.format === "count")
        assert.deepEqual(sorted(targets), sorted(e.targets));
      return e.format === "count"
        ? [String(targets.length)]
        : e.format === "arrow"
          ? enemies.map((s) => a + " " + s)
          : [(e.format === "reach" ? targets : enemies).sort().join(" ")];
    }
    case "block": {
      const y = SQUARES.find((s) => b.get(s)?.color === "b");
      return SQUARES.filter((s) => {
        if (!b.get(s) || s === a || s === y) return false;
        const p = b.remove(s),
          ok = b.attackers(y, "w").includes(a);
        b.put(p, s);
        return ok;
      });
    }
    case "defend":
      return b.attackers(find("p"), "w");
    case "fork":
    case "place":
      return SQUARES.filter(
        (s) =>
          !b.get(s) &&
          jump(s, find("q")) &&
          jump(s, find("r")) &&
          (e.format === "place" || jump(s, find("n"))),
      );
    case "unicorn": {
      let paths = [[find("n")]];
      for (let i = 0; i < 3; i++) {
        paths = paths.flatMap((p) =>
          SQUARES.filter((s) => !b.get(s) && jump(s, p.at(-1))).map((s) => [
            ...p,
            s,
          ]),
        );
        const found = paths.filter((p) => p.at(-1) === a);
        if (found.length) return found.map((p) => p.slice(1).join(" "));
      }
    }
    default:
      throw Error(e.format);
  }
}
export function checkPool() {
  assert.equal(
    version,
    betaDigest,
    "Review synthetic public pool before changing beta manifest",
  );
  assert.equal(new Set(pool.map((e) => e.family)).size, 550);
  parse({ ...empty(), cards: pool.map((e) => e.card) });
  const unique = new Set(),
    counts = {};
  for (const e of pool) {
    for (const board of e.card.front) {
      const ranks = board.fen.split("/");
      assert(!/[pP]/.test(ranks[0] + ranks[7].split(" ")[0]), e.family);
    }
    const { card, format: f } = e;
    counts[card.module] = (counts[card.module] || 0) + 1;
    const key = card.front[0]?.fen.split(" ")[0] ?? card.question.en;
    assert(!unique.has(key), card.id);
    unique.add(key);
    for (const lang of ["de", "en"])
      for (const field of [
        card.question,
        card.explanation,
        card.answer,
        ...card.hints,
      ])
        assert(field[lang]?.trim(), card.id);
    assert(validResponse(e, example(e)) && accepts(e, example(e)), card.id);
    if (f === "fact") {
      assert(
        card.source.startsWith("https://handbook.fide.com/") ||
          card.source === "https://www.britannica.com/topic/chess/History",
      );
      assert.equal(card.options.filter((o) => o.correct)[0].id, example(e));
      continue;
    }
    const expected = full.includes(f) ? legal(e) : geometry(e);
    assert.deepEqual(
      sorted(expected),
      sorted(
        e.solutions.map((s) =>
          sets.includes(f) ? s.split(" ").sort().join(" ") : s,
        ),
      ),
      card.id,
    );
  }
  assert.deepEqual(
    Object.values(counts),
    [60, 90, 60, 60, 100, 40, 50, 40, 50],
  );
  for (const theme of new Set([
    ...pool.map((e) => e.format),
    "Grundlagen",
    "Gemischt",
    "Taktik",
    "Entdecken",
    "Wissen",
    "Partner",
  ]))
    assert.equal(draw(theme, 10).length, 10);
  return counts;
}
