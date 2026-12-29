import { z } from "zod";
export const key = "chessclue.sales-plan.v1";
export const phases = [
  "Angebot",
  "Produktion",
  "Bestellweg",
  "Verkaufsstart",
] as const;
export const states = ["Offen", "In Arbeit", "Blockiert", "Erledigt"] as const;
export const kinds = ["Aktion", "Feature"] as const;
const task = z
  .object({
    id: z.string().min(1).max(64),
    title: z.string().trim().min(1).max(120),
    note: z.string().max(1200),
    phase: z.enum(phases),
    kind: z.enum(kinds),
    status: z.enum(states),
  })
  .strict();
export type Task = z.infer<typeof task>;
const plan = z
  .object({
    version: z.literal(1),
    tasks: z
      .array(task)
      .max(250)
      .refine((rows) => new Set(rows.map((t) => t.id)).size === rows.length),
  })
  .strict();
export function parsePlan(raw: string) {
  return plan.parse(JSON.parse(raw)).tasks;
}
export function serialize(tasks: Task[]) {
  return JSON.stringify(plan.parse({ version: 1, tasks }), null, 2);
}
export function save(tasks: Task[], previous: string | null) {
  const raw = serialize(tasks);
  if (localStorage.getItem(key) !== previous) throw Error("conflict");
  localStorage.setItem(key, raw);
  return raw;
}
function item(
  phase: Task["phase"],
  title: string,
  note: string,
  kind: Task["kind"] = "Aktion",
): Task {
  return { id: title, phase, title, note, kind, status: "Offen" };
}
export const initial = [
  item(
    "Angebot",
    "Startdeck und Zielgruppe festlegen",
    "Einsteigerdeck für Familien eingrenzen. Kartenanzahl, Sprache, Regeln und Lieferumfang festhalten.",
  ),
  item(
    "Angebot",
    "Kaufinteresse prüfen",
    "Familien und Schachvereine eine Proberunde spielen lassen. Nach Kaufabsicht und Zahlungsbereitschaft fragen.",
  ),
  item(
    "Angebot",
    "Preis und Mindestauflage kalkulieren",
    "Angebote für eine Kleinserie einholen. Druck, Verpackung, Versand, Gebühren, Steuern und Rücksendungen je Spiel vom Verkaufspreis abziehen.",
  ),
  item(
    "Produktion",
    "Nutzungsrechte klären",
    "Kommerzielle Nutzung von Aufgaben, Figuren, Logo, Einhorn und Schriften für Druck und Werbung belegen.",
  ),
  item(
    "Produktion",
    "Karten und Regeln freigeben lassen",
    "Trainer prüft Lösungen, Reihenfolge und Hinweise. Texte lektorieren und eine vollständige Partie mit der Zielgruppe testen.",
  ),
  item(
    "Produktion",
    "Kennzeichnung und Verkaufsbedingungen prüfen lassen",
    "Für den Zielmarkt Gewerbe, Steuern, Produktsicherheit, Pflichtangaben auf der Verpackung, Anbieterangaben, Datenschutz, Widerruf und Preisangaben klären.",
  ),
  item(
    "Produktion",
    "Druckdaten und Muster abnehmen",
    "Format, Beschnitt und Farbprofil mit der Druckerei festlegen. Druckdaten prüfen und Muster auf Lesbarkeit, Schnitt und passende Rückseiten kontrollieren.",
  ),
  item(
    "Produktion",
    "Lieferfähigkeit sichern",
    "Kleine Auflage oder Fertigung auf Bestellung vereinbaren. Verpackung, Bestand, Versandkosten, Lieferzeit und Rücknahme klären.",
  ),
  item(
    "Bestellweg",
    "Bezahlung und Bestellbestätigung einrichten",
    "Verkaufsplattform auswählen. Zahlung, Bestätigung, Rechnung und Rückerstattung für das Startdeck einrichten.",
    "Feature",
  ),
  item(
    "Bestellweg",
    "Produktseite mit dem Shop verbinden",
    "Musterfotos, Lieferumfang, Gesamtpreis, Versand und Lieferzeit ergänzen. Kaufbutton mit bestätigtem Shopziel zunächst in der Vorschau testen.",
    "Feature",
  ),
  item(
    "Bestellweg",
    "Testbestellung abschließen",
    "Am Smartphone vom Kaufbutton bis zur Bestätigung testen. Zahlung, Storno, Erstattung und Probeversand prüfen.",
  ),
  item(
    "Verkaufsstart",
    "Angebot freischalten und vorstellen",
    "Nach Freigabe den Hinweis „Noch nicht erhältlich“ ersetzen. Bestelllink live prüfen und das Spiel bei einem Vereinsabend vorführen.",
  ),
  item(
    "Verkaufsstart",
    "Ersten bezahlten Auftrag bestätigen",
    "Echten Zahlungseingang im Shop prüfen, Bestellung bestätigen und Versand auslösen. Keine Kundendaten in diesem Plan erfassen.",
  ),
];
