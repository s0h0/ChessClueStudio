import { displayedMarks, legend } from "./annotations.ts";
import type { Card } from "./model.ts";

const pieces: Record<string, string> = { D: "Q", T: "R", L: "B", S: "N" };
function moves(text: string, lang: string) {
  return Array.from(
    text.matchAll(
      /(?<![\p{L}\d])(?:[KQRBNLSTD][a-h1-8]?|[a-h](?=x))?x?([a-h][1-8])(?:=[QRBNLSTD])?[+#]?(?![\p{L}\d])/gu,
    ),
    (m) => ({
      square: m[1],
      san: lang === "de" ? m[0].replace(/[DTLS]/g, (s) => pieces[s]) : m[0],
    }),
  );
}

// Compare each translation unit separately. Word order may change in translation.
export function bilingualIssues(c: Card, requireBoardColors = false) {
  const errors: string[] = [];
  function pair(
    name: string,
    field: Card["question"],
    back: boolean,
    caption = false,
  ) {
    const marks = (back ? c.back : c.front).flatMap((b) =>
      displayedMarks(b, back ? 4 : c.visible),
    );
    const fail = (message: string) =>
      errors.push("DE/EN · " + name + " · " + message);
    function signature(lang: string) {
      const text = field[lang] ?? "";
      if (!text.trim()) fail("Missing " + lang);
      if (/##|#[a-z]+#|<\/?[a-z][^>]*>|�/i.test(text))
        fail("Legacy formatting " + lang);
      const spans: string[] = [];
      if (requireBoardColors && (name === "question" || name === "answer")) {
        const uncolored = text.replace(/\[[a-z]+\|[^\]]+\]/g, " ");
        for (const { square } of moves(uncolored, lang))
          if (marks.some((m) => (m.to ?? m.from) === square))
            fail(lang + " · missing board color " + square);
      }
      const plain = text.replace(
        /\[([a-z]+)\|([^\[\]|]+)\]/g,
        (_, role: string, value: string) => {
          if (
            caption ||
            /[\r\n]/.test(value) ||
            !Object.hasOwn(legend, role) ||
            !value.trim() ||
            (!back && ["solution", "correct", "incorrect"].includes(role))
          )
            fail("Invalid role " + role + " " + lang);
          const refs = moves(value, lang);
          if (
            !refs.length &&
            role !== "solution" &&
            // The answer names the total, not a particular highlighted square.
            !(
              name === "answer" &&
              role === "correct" &&
              c.back.some(
                (b) =>
                  b.kind === "teaching" &&
                  b.counting === "fields" &&
                  b.marks.some(
                    (m) =>
                      m.stage === 4 &&
                      m.role === "focus" &&
                      m.shape === "square",
                  ),
              )
            ) &&
            (back ? c.back : c.front).length &&
            !marks.some((m) => m.role === role)
          )
            fail(lang + " · missing board role " + role);
          spans.push(
            role +
              ":" +
              refs
                .map((r) => r.san)
                .sort()
                .join(","),
          );
          for (const { square } of refs) {
            if (!(back ? c.back : c.front).length) continue;
            const direct = marks.filter((m) => !m.to && m.from === square);
            const targets = direct.length
              ? direct
              : marks.filter((m) => m.to === square);
            if (!targets.some((m) => m.role === role))
              fail(lang + " · " + square + " · board mismatch " + role);
          }
          return value;
        },
      );
      if (/[\[\]|]/.test(plain)) fail("Invalid markup " + lang);
      return JSON.stringify([
        spans.sort(),
        moves(plain, lang).map((r) => r.san),
        plain
          .match(/\b[O0]-[O0](?:-[O0])?[+#]?/g)
          ?.map((m) => m.replaceAll("0", "O")),
      ]);
    }
    if (signature("de") !== signature("en"))
      fail("Different roles or chess notation");
  }
  pair("question", c.question, false);
  pair("answer", c.answer, true);
  if (c.explanation.de || c.explanation.en)
    pair("explanation", c.explanation, true);
  c.hints.forEach((h, i) => pair("hint " + (i + 1), h, i >= c.visible));
  c.options.forEach((o) => pair("option " + o.id, o.text, false));
  for (const side of ["visual", "solutionVisual"] as const) {
    const v = c[side];
    if (v?.type === "pieces" || v?.type === "matching")
      v.items.forEach((item, i) =>
        pair(
          side + " " + (i + 1),
          item.caption,
          side === "solutionVisual",
          true,
        ),
      );
  }
  return errors;
}
