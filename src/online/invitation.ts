import { validCode } from "./game";

// Only extract a room reference. Never navigate to a pasted URL.
export function roomCode(input: string) {
  const part =
    input
      .trim()
      .split(/#spielen\/raum\//i)
      .at(-1) ?? "";
  let raw = part;
  try {
    raw = decodeURIComponent(part);
  } catch {}
  return raw
    .split(/[?#]/)[0]
    .replace(/\/$/, "")
    .replace(/[\s-]/g, "")
    .toUpperCase();
}

export function codeHint(code: string) {
  if (!code) return "Gib sechs Zeichen ein oder füge den Einladungslink ein.";
  if (validCode(code)) return "Code vollständig. Du kannst beitreten.";
  if (code.length > 6)
    return "Der Code hat nur sechs Zeichen. Prüfe deinen Link.";
  if (!validCode(code.padEnd(6, "A")))
    return "Prüfe den Code. I, O, 0 und 1 kommen nicht vor.";
  return "Noch " + (6 - code.length) + " Zeichen.";
}

export function roomURL(
  page: Pick<Location, "origin" | "pathname">,
  code: string,
) {
  return page.origin + page.pathname + "#spielen/raum/" + code;
}
