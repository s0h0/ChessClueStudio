import { annotationProblems } from "./legacyChecks.ts";
import { legacyText, legacyScene } from "./legacy.ts";
import Papa from "papaparse";
import { create, empty, parse, type Card, type Project } from "./model.ts";
import { openVault } from "./vault.ts";
export function migrate(rows: string[][]) {
  const [header, ...data] = rows,
    p = empty();
  if (
    !header.includes("ID") ||
    !header.includes("QuestionType") ||
    new Set(header).size !== header.length
  )
    throw Error("Unrecognized legacy header");
  for (const row of data) {
    if (row.length !== header.length) throw Error("Inconsistent row width");
    const raw = Object.fromEntries(header.map((h, i) => [h, row[i]]));
    const kind: Card["kind"] = (
      {
        Text: "knowledge",
        Diagram: "diagram",
        Image: "image",
        Multigram: raw.QuestionImage && !raw.QuestionFEN ? "image" : "multi",
        MultipleChoise: "choice",
      } as const
    )[raw.QuestionType as "Image"];
    if (!kind) throw Error("Unknown legacy card type");
    const c = create(kind),
      n = Number(raw.Difficulty);
    c.id = raw.ID;
    c.legacy = raw;
    c.mapped = !!(
      raw.Module &&
      raw.Topic &&
      !raw.QuestionOptionImage &&
      !annotationProblems(raw).length
    );
    function convert(value: string) {
      const result = legacyText(value);
      if (!result.supported) c.mapped = false;
      return result.text;
    }
    c.module = raw.Module || "";
    c.objective = raw.Topic || "";
    c.difficulty = n;
    c.editions[0].level = n;
    if (/^\d+$/.test(raw.Order)) c.editions[0].order = Number(raw.Order);
    c.editions[0].points = n;
    c.question = {
      en: convert(raw.QuestionText),
      de: convert(raw.QuestionTextDE),
    };
    c.answer = { en: convert(raw.AnswearText), de: convert(raw.AnswearTextDE) };
    c.front = raw.QuestionFEN
      ? [
          legacyScene(
            raw.QuestionFEN,
            raw.QuestionArrow,
            raw.QuestionFENcoloring,
            raw.QuestionFenStyle,
          ),
        ]
      : [];
    c.back = raw.AnswearFEN
      ? [
          legacyScene(
            raw.AnswearFEN,
            raw.AnswerArrow,
            raw.AnswearFENcoloring,
            raw.AnswerFenStyle,
            true,
          ),
        ]
      : [];
    if (raw.QuestionOptions) {
      const german = raw.QuestionOptionsDE?.split("#") ?? [];
      if (german.length > raw.QuestionOptions.split("#").length)
        c.mapped = false;
      c.options = raw.QuestionOptions.split("#").map((en, i) => ({
        id: String(i),
        text: (() => {
          const de = german[i] ?? "";
          if (/\.(png|jpe?g)$/i.test(en.trim())) {
            if (en.trim().toLowerCase() !== de.trim().toLowerCase())
              c.mapped = false;
            return { en: "Diagram " + (i + 1), de: "Bild " + (i + 1) };
          }
          return { en: convert(en), de: convert(de) };
        })(),
        correct: raw.QuestionIndex !== "" && i === Number(raw.QuestionIndex),
      }));
    }
    p.cards.push(c);
  }
  p.cards.sort(
    (a, b) =>
      (a.editions[0].order ?? Infinity) - (b.editions[0].order ?? Infinity),
  );
  return parse(p);
}
export function csvRows(s: string) {
  const r = Papa.parse<string[]>(s, { skipEmptyLines: true });
  if (r.errors.length) throw Error("Malformed CSV");
  return r.data;
}
// A record can span several rows so embedded images survive Excel's cell limit.
export function table(p: Project) {
  const { cards, ...settings } = parse(p);
  const rows = [
    ["Record", "Part", "JSON", "English question", "German question"],
  ];
  function add(kind: string, data: unknown, c?: Card) {
    const parts = JSON.stringify(data).match(/[\s\S]{1,14000}/gu)!;
    parts.forEach((v, i) =>
      rows.push([
        kind,
        String(i),
        "~" + v,
        ...["en", "de"].map((l) =>
          i || !c?.question[l] ? "" : "~" + c.question[l],
        ),
      ]),
    );
  }
  add("Settings", settings);
  cards.forEach((c) => add("Card", c, c));
  return rows;
}
export function fromRows(rows: string[][]) {
  if (rows[0]?.[0] !== "Record") return migrate(rows);
  const cards: Card[] = [];
  let settings;
  for (let i = 1; i < rows.length;) {
    const row = rows[i];
    let part = 0,
      s = "";
    do {
      const r = rows[i++];
      if (r[0] !== row[0] || r[1] !== String(part++) || !r[2].startsWith("~"))
        throw Error("Broken record sequence");
      s += r[2].slice(1);
    } while (i < rows.length && rows[i][1] !== "0");
    const value = JSON.parse(s);
    if (row[0] === "Settings" && !settings) settings = value;
    else if (row[0] === "Card") {
      for (const [j, l] of ["en", "de"].entries())
        if (row[j + 3] && row[j + 3] !== "~" + value.question[l]) {
          value.question[l] = row[j + 3].replace(/^~/, "");
          value.approved = false;
          value.checks = [];
        }
      cards.push(value);
    } else throw Error("Unknown record");
  }
  return parse({ ...settings, cards });
}
export async function read(file: File, pass: string) {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "xlsx") {
    const { readSheet } = await import("read-excel-file/browser");
    return fromRows(
      (await readSheet(file)).map((row) => row.map((x) => String(x ?? ""))),
    );
  }
  const s = await file.text();
  if (ext === "vault") return openVault(s, pass);
  return ext === "csv" ? fromRows(csvRows(s)) : parse(JSON.parse(s));
}
export async function serialize(p: Project, ext: string) {
  if (ext === "json") return new Blob([JSON.stringify(parse(p), null, 2)]);
  if (ext === "csv") return new Blob([Papa.unparse(table(p))]);
  const { default: write } = await import("write-excel-file/browser");
  return write(
    table(p).map((row) => row.map((value) => ({ value, type: String }))),
  ).toBlob();
}
const downloads = new Set<string>();
export function revokeDownloads() {
  for (const url of downloads) URL.revokeObjectURL(url);
  downloads.clear();
}
export function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  downloads.add(a.href);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    downloads.delete(a.href);
  }, 30000);
}
