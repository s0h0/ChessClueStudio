import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { pool, label } from "../src/pool/catalogue";
import { example } from "../src/pool/engine";
import { Question } from "../src/pool/Player";
import { CardText, AnswerText } from "../src/pool/CardText";
import { FeedbackSession } from "../src/feedback";

it("keeps context and matching answers separate, with whole words only", () => {
  const html = renderToStaticMarkup(
    <CardText
      text="Auf e4 steht der Springer, e5 ist frei. Springergabel!"
      answers={["e4", "Springer"]}
    />,
  );
  expect(html).toContain('class="card-term right">e4</span>');
  expect(html).toContain('class="card-term right">Springer</span>');
  expect(html).toContain('class="card-term">e5</span>');
  expect(html).toContain("Springergabel!");
  expect(html.replace(/<[^>]*>/g, "")).toBe(
    "Auf e4 steht der Springer, e5 ist frei. Springergabel!",
  );
});
it("distinguishes sets from moves", () => {
  expect(
    renderToStaticMarkup(
      <AnswerText value="a4 b6" format="attack" lang="de" />,
    ),
  ).not.toContain("→");
  expect(
    renderToStaticMarkup(<AnswerText value="a4 b6" format="move" lang="de" />),
  ).toContain("a4 → b6");
});
it("only shows correct tokens at reveal across every pool format in DE and EN", () => {
  for (const format of new Set(pool.map((e) => e.format))) {
    const e = pool.find((e) => e.format === format)!;
    for (const lang of ["de", "en"] as const) {
      const show = (reveal?: string) =>
        renderToStaticMarkup(
          <FeedbackSession>
            <Question
              e={e}
              lang={lang}
              locked
              submit={() => {}}
              reveal={reveal}
            />
          </FeedbackSession>,
        );
      expect(show()).not.toMatch(/card-term right|answer-token|pool-result/);
      const result = show(example(e));
      expect(result).toContain('data-result="right"');
      expect(result).toContain("answer-token right");
      expect(result.match(/<h2[^>]*>(.*?)<\/h2>/)?.[1]).not.toContain(
        "card-term right",
      );
      if (format === "fact") expect(result).toContain(label(example(e), lang));
    }
  }
});
it("distinguishes mistakes, missing answers and shared solutions", () => {
  function show(format: "locate" | "team", value: string) {
    return renderToStaticMarkup(
      <FeedbackSession>
        <Question
          e={pool.find((e) => e.format === format)!}
          lang="de"
          locked
          submit={() => {}}
          reveal={value}
          role={format === "team" ? "attack" : undefined}
        />
      </FeedbackSession>,
    );
  }
  const task = pool.find((e) => e.format === "locate")!;
  const wrong = example(task) === "a1" ? "h8" : "a1";
  expect(show("locate", wrong)).toContain(
    'class="answer-token wrong">' + wrong,
  );
  expect(show("locate", "")).not.toContain("answer-token wrong");
  expect(show("team", "a1")).toContain('data-result="team"');
  expect(show("team", "a1")).not.toContain("answer-token wrong");
});
import { splitCopy } from "../src/pool/CardText";
it("keeps embedded tips out of the question and marks exact phrases", () => {
  expect(
    splitCopy(
      "Who starts a game of chess with the first move?  ##T Think about the two colors of the chess pieces. ##xT",
    ),
  ).toEqual({
    question: "Who starts a game of chess with the first move?",
    hint: "Think about the two colors of the chess pieces.",
  });
  const html = renderToStaticMarkup(
    <CardText
      text="<b>white king</b> and white kingside"
      answers={["white king"]}
    />,
  );
  expect(html).toBe(
    '<span class="card-term right">white king</span> and white kingside',
  );
});
