import type { Card } from "./model.ts";

// Marker parsing produces text only. Never pass imported HTML to the DOM.
export function plainCopy(input: string) {
  return input
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "");
}
export function splitCopy(input: string, lang = "en") {
  const hints: string[] = [];
  const question = plainCopy(input).replace(
    /##T([\s\S]*?)(?:##xT|$)/g,
    (_, s: string) => {
      const hint = clean(s, false, lang).trim();
      if (hint && !hints.includes(hint)) hints.push(hint);
      return " ";
    },
  );
  return { question: clean(question, false, lang).trim(), hints };
}
function clean(s: string, answer: boolean, lang: string) {
  return s
    .replace(/##(?:[123]?C|Q)([^#]*?)##E/g, (_, value: string) => {
      const part = value.trim();
      return answer && part && !/[\[\]\n]/.test(value)
        ? value.replace(part, () => "[solution|" + part + "]")
        : value;
    })
    .replace(/##pYN/g, lang === "de" ? "Ja / Nein" : "Yes / No")
    .replace(/##p([YN])/g, (_, v: string) =>
      lang === "de" ? (v === "Y" ? "Ja" : "Nein") : v === "Y" ? "Yes" : "No",
    )
    .replace(/##choice(\d+)/g, lang === "de" ? "Option $1" : "Choice $1")
    .replace(/##p2/g, "")
    .replace(/##(?:xT|T|E|[123]?C|Q)/g, "");
}
export function normalizeLegacy(c: Card) {
  if (!c.legacy) return c;
  const question = { ...c.question },
    answer = { ...c.answer },
    extra: Card["hints"] = [];
  let changed = false;
  for (const [lang, value] of Object.entries(question)) {
    if (!value.includes("##")) continue;
    const split = splitCopy(value, lang);
    question[lang] = split.question;
    split.hints.forEach((v, i) => {
      (extra[i] ??= {})[lang] = v;
    });
    changed = true;
  }
  for (const [lang, value] of Object.entries(answer)) {
    if (!value.includes("##")) continue;
    answer[lang] = clean(plainCopy(value), true, lang).trim();
    changed = true;
  }
  if (!changed) return c;
  const hints = c.hints.concat(
    extra.filter(
      (h) =>
        !c.hints.some((old) =>
          Object.entries(h).every(([k, v]) => old[k] === v),
        ),
    ),
  );
  return {
    ...c,
    question,
    answer,
    hints,
    approved: false,
    checks: [],
    reviewFingerprint: undefined,
  };
}
