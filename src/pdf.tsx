import type { PrintEntry } from "./printBatch";
import { insertKind, insertArt, insertText } from "./a6";
import { jsPDF } from "jspdf";
import "svg2pdf.js";
import { renderToStaticMarkup } from "react-dom/server";
import { face, slot } from "./layout";
import { encode } from "./vault";
import { save } from "./exchange";
import { inspectBatch, sheetSize } from "./preflight";
import { type Project } from "./model";
export async function proof(
  p: Project,
  cards: PrintEntry[],
  lang: string,
  mode: string,
) {
  const inserts = cards.filter(({ card }) => insertKind(card, lang));
  const playing = cards.filter(({ card }) => !insertKind(card, lang));
  const errors = await inspectBatch(p, cards, lang, mode);
  if (errors.length)
    throw Error(errors.map((e) => e.card + " · " + e.problem).join("\n"));
  const bold = encode(
    new Uint8Array(await (await fetch("./DejaVuSans-Bold.ttf")).arrayBuffer()),
  );
  const { width, height, bleed: b } = p.layout,
    w = width + 2 * b,
    h = height + 2 * b;
  const sheet = mode === "A4 duplex",
    { cols, rows, count } = sheetSize(p);
  const font = encode(
    new Uint8Array(await (await fetch("./DejaVuSans.ttf")).arrayBuffer()),
  );
  async function generate(sides: boolean[], suffix: string) {
    const doc = new jsPDF({
      unit: "mm",
      format: sheet ? "a4" : inserts.length ? [105, 148] : [w, h],
      orientation: !sheet && !inserts.length && w > h ? "l" : "p",
      putOnlyUsedFonts: true,
      compress: true,
    });
    doc.addFileToVFS("Studio.ttf", font);
    doc.addFont("Studio.ttf", "Studio", "normal");
    doc.addFileToVFS("StudioTitle.ttf", bold);
    doc.addFont("StudioTitle.ttf", "StudioTitle", "normal");
    doc.setFont("Studio");
    let pages = 0;
    function page(width: number, height: number) {
      if (pages++) doc.addPage([width, height], width > height ? "l" : "p");
    }
    for (const { card: insert } of inserts) {
      const kind = insertKind(insert, lang)!;
      for (const back of sides) {
        const response = await fetch(insertArt(kind, back));
        if (!response.ok) throw Error("A6 artwork unavailable · " + kind);
        const art = new Uint8Array(await response.arrayBuffer());
        page(sheet ? 210 : 105, sheet ? 297 : 148);
        const x = sheet ? 52.5 : 0,
          y = sheet ? 74.5 : 0;
        doc.addImage(
          art,
          kind === "story" ? "JPEG" : "PNG",
          x,
          y,
          105,
          148,
          insert.id + String(back),
        );
        // Keep the text selectable in exported proofs as well as in Studio.
        doc.saveGraphicsState();
        doc.setFont("Studio").setFontSize(8);
        doc.text(insertText(kind, back), x + 5, y + 9, {
          renderingMode: "invisible",
          maxWidth: 95,
        });
        doc.restoreGraphicsState();
        if (sheet) {
          doc.setLineWidth(0.12);
          for (const dx of [-1, 1])
            for (const dy of [-1, 1]) {
              const a = x + (dx > 0 ? 105 : 0),
                b = y + (dy > 0 ? 148 : 0);
              doc.line(a + dx, b, a + 4 * dx, b);
              doc.line(a, b + dy, a, b + 4 * dy);
            }
        }
      }
    }
    const step = sheet ? count : 1;
    for (let start = 0; start < playing.length; start += step)
      for (const back of sides) {
        page(sheet ? 210 : w, sheet ? 297 : h);
        for (const [index, { card: c, deck }] of playing
          .slice(start, start + step)
          .entries()) {
          const [col, row] = slot(index, cols, back);
          const x = sheet ? (210 - cols * (w + 4)) / 2 + 2 + col * (w + 4) : 0,
            y = sheet ? (297 - rows * (h + 4)) / 2 + 2 + row * (h + 4) : 0;
          try {
            const markup = renderToStaticMarkup(
              face(c, p, lang, deck, back, false, true).svg,
            );
            const svg = new DOMParser().parseFromString(
              markup,
              "image/svg+xml",
            ).documentElement;
            if (svg.localName !== "svg")
              throw Error("SVG serialization failed");
            await doc.svg(svg, { x, y, width: w, height: h });
          } catch {
            throw Error(
              c.id +
                " · " +
                lang +
                " · " +
                (back ? "back" : "front") +
                " · PDF rendering failed",
            );
          }
          if (sheet) {
            doc.setLineWidth(0.12);
            for (const i of [0, 1])
              for (const j of [0, 1]) {
                const X = x + i * w,
                  Y = y + j * h;
                doc.line(
                  X,
                  Y + (j ? -b : b),
                  X + (i ? 1.6 : -1.6),
                  Y + (j ? -b : b),
                );
                doc.line(
                  X + (i ? -b : b),
                  Y,
                  X + (i ? -b : b),
                  Y + (j ? 1.6 : -1.6),
                );
              }
          }
        }
      }
    save(doc.output("blob"), "ChessClue-proof" + suffix + ".pdf");
  }
  if (mode === "Separate") {
    await generate([false], "-front");
    await generate([true], "-back");
  } else await generate([false, true], "");
}

export async function insert() {
  const doc = new jsPDF({ format: "a5", unit: "mm" });
  doc.addFileToVFS(
    "Studio.ttf",
    encode(
      new Uint8Array(await (await fetch("./DejaVuSans.ttf")).arrayBuffer()),
    ),
  );
  doc.addFont("Studio.ttf", "Studio", "normal");
  doc.setFont("Studio");
  const pages = [
    [
      "Quick rules",
      "One deck is enough for everyone. Play the cards in order. Shuffle only for replay. Play five rounds with one question per player. Keep solutions hidden until the answer is final.",
      "Each correct answer earns one point. A miss or pass scores zero. Explain missed answers together. Highest total wins. Ties are shared.",
      "Bulbs count only as practice stars. Each creative contribution earns one point once. Set the four final tests aside.",
      "Cooperative play: agree on a shared target before starting. Count correct answers once. Reach the target by the final round to win together.",
      "Optional actions in the complete set only. Draw one per player per cycle. Never replace a scheduled turn or stack doubles. Allow one extra hint by agreement. Challenge only after a miss and before revealing the answer. Bonus turns cannot draw more actions.",
    ],
    [
      "Kurzregeln",
      "Ein Deck reicht für alle. Spielt die Karten der Reihe nach. Mischt erst zum Wiederholen. Spielt fünf Runden mit je einer Frage pro Person. Verdeckt die Lösung bis zur Antwort.",
      "Jede richtige Antwort gibt einen Punkt. Fehler oder Passen ergeben null Punkte. Besprecht die Lösungen. Die höchste Summe gewinnt, bei Gleichstand gemeinsam.",
      "Glühbirnen zählen nur beim Üben. Eine Fantasieidee gibt einmal 1 Punkt. Legt die vier Testkarten beiseite.",
      "Gemeinsam spielen: Vereinbart vorab ein Punkteziel. Zählt richtige Antworten einmal. Erreicht das Ziel bis zum Ende der letzten Runde.",
      "Nur im Komplettset gibt es optionale Aktionen. Zieht eine pro Person und Durchgang. Kein Zug entfällt. Keine mehrfachen Verdopplungen. Zusatztipps nach Absprache. Eine Herausforderung gilt nach einem Fehler vor dem Aufdecken. Keine neue Aktion im Extrazug.",
    ],
  ];
  pages.forEach(([title, ...body], i) => {
    if (i) doc.addPage();
    doc
      .setFontSize(18)
      .setTextColor("#573198")
      .text("ChessClue · " + title, 12, 19);
    doc.setFontSize(11).setTextColor("#242138");
    let y = 32;
    for (const paragraph of body) {
      const lines = doc.splitTextToSize(paragraph, 122);
      doc.text(lines, 12, y);
      y += lines.length * 5 + 5;
    }
  });
  save(doc.output("blob"), "ChessClue-rules-proof.pdf");
}
