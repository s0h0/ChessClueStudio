import { lesson, rounds } from "../match.ts";
import { puzzles } from "../trial.ts";
import { empty, create, scene, type Board, type Card } from "../model.ts";
import { samples } from "../samples.ts";
export const publicSamples = samples();
export const quiz = empty();
quiz.languages = ["de"];
function task(
  id: string,
  objective: string,
  rule: NonNullable<Card["learning"]>["rule"],
  cue: string,
  b: Board,
  accepted: string[],
  q: string,
  hint: string,
  why: string,
  marks: Board["marks"],
) {
  const c = create("diagram");
  const answer = accepted.join(", ");
  Object.assign(c, {
    id,
    module: objective.slice(0, 3),
    objective,
    stage: "P4",
    question: { de: q },
    answer: { de: answer },
    explanation: { de: why },
    hints: [{ de: hint }],
    front: [b],
    back: [{ ...b, marks }],
    learning: {
      family: objective,
      variation: id,
      revision: 1,
      activity: "quiz",
      rule,
      cue,
      accepted,
      response: accepted.length === 1 ? "one" : "all",
      provenance: "ChessClue original · synthetic",
    },
  });
  quiz.cards.push(c);
}
for (let i = 0; i < rounds; i++)
  for (const mirror of [0, 1]) {
    const { board, target, q, hint, why, marks } = lesson(mirror << i, i);
    task(
      "quiz." + i + "." + mirror,
      ["M01.black", "M02.pawn", "M02.rook", "M03.block", "M05.fork"][i],
      (["coordinate", "capture", "capture", "check", "fork"] as const)[i],
      [target, "P", "R", "B", "N"][i],
      board,
      [target],
      q,
      hint,
      why,
      marks,
    );
  }
for (const [i, t] of puzzles.entries()) {
  task(
    "trial." + i,
    ["M01.black", "M04.knight", "M03.block"][i],
    (["coordinate", "attack", "check"] as const)[i],
    ["c6", "N", "B"][i],
    trialBoard(i),
    t.targets,
    t.q,
    t.hint,
    t.ex,
    trialMarks(i),
  );
}
import { trialBoard, trialMarks } from "../trial.ts";
