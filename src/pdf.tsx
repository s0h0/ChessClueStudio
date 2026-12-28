import { jsPDF } from "jspdf";
import "svg2pdf.js";
import { renderToStaticMarkup } from "react-dom/server";
import { face, slot } from "./layout";
import { encode } from "./vault";
import { save } from "./exchange";
import { issues, type Project, type Card } from "./model";
export async function proof(
  p: Project,
  cards: Card[],
  lang: string,
  deck: string,
  mode: string,
) {
  await document.fonts.load("14px Studio");
  const { width, height, bleed: b } = p.layout,
    w = width + 2 * b,
    h = height + 2 * b;
  const sheet = mode === "A4 duplex",
    cols = Math.floor(200 / (w + 4)),
    rows = Math.floor(287 / (h + 4)),
    count = cols * rows;
  if (sheet && !count) throw Error("Card too large for A4");
  if (!cards.length) throw Error("No matching cards");
  for (const c of cards) {
    const problem = issues(c, p)[0];
    if (problem || !c.editions.some((e) => e.deck === deck))
      throw Error(c.id + " · " + (problem || "Missing edition"));
    if ([false, true].some((side) => face(c, p, lang, deck, side).overflow))
      throw Error("Overflow on " + c.id);
  }
  const font = encode(
    new Uint8Array(await (await fetch("./DejaVuSans.ttf")).arrayBuffer()),
  );
  async function generate(sides: boolean[], suffix: string) {
    const doc = new jsPDF({
      unit: "mm",
      format: sheet ? "a4" : [w, h],
      orientation: !sheet && w > h ? "l" : "p",
      putOnlyUsedFonts: true,
      compress: true,
    });
    doc.addFileToVFS("Studio.ttf", font);
    doc.addFont("Studio.ttf", "Studio", "normal");
    doc.setFont("Studio");
    let pages = 0;
    const step = sheet ? count : 1;
    for (let start = 0; start < cards.length; start += step)
      for (const back of sides) {
        if (pages++) doc.addPage();
        for (const [index, c] of cards.slice(start, start + step).entries()) {
          const [col, row] = slot(index, cols, back);
          const x = sheet ? (210 - cols * (w + 4)) / 2 + 2 + col * (w + 4) : 0,
            y = sheet ? (297 - rows * (h + 4)) / 2 + 2 + row * (h + 4) : 0;
          const markup = renderToStaticMarkup(face(c, p, lang, deck, back).svg);
          const svg = new DOMParser().parseFromString(
            markup,
            "image/svg+xml",
          ).documentElement;
          if (svg.localName !== "svg") throw Error("SVG serialization failed");
          await doc.svg(svg, { x, y, width: w, height: h });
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
