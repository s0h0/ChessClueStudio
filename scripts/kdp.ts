import { z } from "zod";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const label = z.string().trim().min(1);
const inputs = {
  format: z.enum(["6 × 9 Zoll", "8,5 × 11 Zoll"]),
  seiten: z.int().positive(),
  druck: z.enum(["S/W", "Standardfarbe"]),
  markt: z.literal("Amazon.de"),
  waehrung: z.literal("EUR"),
  preisCent: z.int().positive(),
  satzProzent: z.union([z.literal(50), z.literal(60)]),
  druckCent: z.int().positive(),
  fixCent: z.int().nonnegative(),
};
const source = z.union([
  z.literal("Annahme"),
  z.strictObject({ quelle: z.url(), stand: z.iso.date() }),
]);
const variant = z
  .strictObject({ id: label, ...inputs })
  .refine(
    (v) => v.satzProzent === (v.preisCent >= 999 ? 60 : 50),
    "KDP-Preisstufe prüfen",
  );
const product = z
  .strictObject({
    varianten: z.array(variant).min(2),
    empfehlung: z.strictObject({ id: label, grund: label, risiko: label }),
  })
  .refine(
    (p) => p.varianten.some((v) => v.id === p.empfehlung.id),
    "Unbekannte Empfehlung",
  )
  .refine(
    (p) =>
      new Set(p.varianten.map((v) => [v.format, v.seiten, v.druck].join("/")))
        .size >= 2,
    "Zwei Ausstattungen erforderlich",
  );
const names = ["Quizkartenheft", "Arbeitsblättermappe"] as const;
export const schema = z
  .strictObject({
    stundensatzCent: z.int().positive(),
    herkunft: z.record(
      z.enum([...Object.keys(inputs), "stundensatzCent"]),
      source,
    ),
    Quizkartenheft: product,
    Arbeitsblättermappe: product,
  })
  .refine((d) => {
    const ids = names.flatMap((name) => d[name].varianten.map((v) => v.id));
    return new Set(ids).size === ids.length;
  }, "Doppelte ID");

type Costs = Pick<
  z.infer<typeof variant>,
  "preisCent" | "satzProzent" | "druckCent" | "fixCent"
>;
export function calculate(v: Costs) {
  const beitragCent =
    Math.round((v.preisCent * v.satzProzent) / 100) - v.druckCent;
  return {
    beitragCent,
    schwelle: beitragCent > 0 ? Math.ceil(v.fixCent / beitragCent) : null,
  };
}
const euro = (cent: number) => (cent / 100).toFixed(2).replace(".", ",") + " €";
export function render(input: unknown) {
  const data = schema.parse(input);
  const lines = [
    "<!-- kdp:start -->",
    "| Produkt | ID | Format | Seiten | Druck | Preisbasis | Satz | Druckkosten | Fixkosten | Beitrag/Stück | Kostendeckung (Stück) |",
    "|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|",
  ];
  for (const name of names) {
    for (const v of data[name].varianten) {
      const c = calculate(v);
      lines.push(
        "| " +
          [
            name,
            v.id,
            v.format,
            v.seiten,
            v.druck,
            euro(v.preisCent),
            v.satzProzent + " %",
            euro(v.druckCent),
            euro(v.fixCent),
            euro(c.beitragCent),
            c.schwelle ?? "nicht erreichbar",
          ].join(" | ") +
          " |",
      );
    }
  }
  for (const name of names) {
    const e = data[name].empfehlung;
    lines.push(
      "",
      "### " + name + " · " + e.id,
      "",
      e.grund,
      "",
      "**Risiko** · " + e.risiko,
    );
  }
  const hours = names.flatMap((name) =>
    data[name].varianten.map(
      (v) =>
        v.id +
        " " +
        (v.fixCent / data.stundensatzCent).toLocaleString("de-DE", {
          maximumFractionDigits: 2,
        }) +
        " Stunden",
    ),
  );
  lines.push(
    "",
    "Bei angenommenen " +
      euro(data.stundensatzCent) +
      " pro Stunde ergeben sich folgende Arbeitsbudgets für Satz, Redaktion und Prüfung.",
    "",
    ...hours.map((h) => "- " + h),
    "",
  );
  return [...lines, "<!-- kdp:end -->"].join("\n");
}
export const readData = () =>
  JSON.parse(
    readFileSync(new URL("../docs/kdp.json", import.meta.url), "utf8"),
  );
export function update(paper: string, input: unknown) {
  const section = /<!-- kdp:start -->[\s\S]*?<!-- kdp:end -->/g;
  if (
    paper.split("<!-- kdp:start -->").length !== 2 ||
    paper.split("<!-- kdp:end -->").length !== 2 ||
    paper.match(section)?.length !== 1
  )
    throw Error("KDP-Abschnitt fehlt oder mehrfach vorhanden");
  return paper.replace(section, () => render(input));
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file = new URL("../docs/KDP.md", import.meta.url);
  writeFileSync(file, update(readFileSync(file, "utf8"), readData()));
}
