import { jsPDF } from "jspdf";
import "svg2pdf.js";
import { encode } from "../vault";
import type { Sheet } from "./composition";
import type { Geometry } from "./kdp";
export async function fonts() {
  return Promise.all(
    ["DejaVuSans", "DejaVuSans-Bold"].map(async (name) => {
      const response = await fetch("./" + name + ".ttf");
      if (!response.ok) throw Error("Font unavailable");
      return encode(new Uint8Array(await response.arrayBuffer()));
    }),
  );
}
export async function pdf(sheets: Sheet[], files: string[]) {
  const { width, height } = sheets[0],
    format = [width, height],
    orientation = width > height ? "l" : "p";
  const doc = new jsPDF({
    unit: "pt",
    format,
    orientation,
    compress: true,
    putOnlyUsedFonts: true,
  });
  for (const [i, name] of ["Studio", "StudioTitle"].entries()) {
    doc.addFileToVFS(name + ".ttf", files[i]);
    doc.addFont(name + ".ttf", name, "normal");
  }
  doc.setFont("Studio");
  for (const [i, s] of sheets.entries()) {
    if (i) doc.addPage(format, orientation);
    if (
      width !== s.width ||
      height !== s.height ||
      doc.internal.pageSize.getWidth() !== width ||
      doc.internal.pageSize.getHeight() !== height
    )
      throw Error("Page size mismatch");
    const page = s.svg;
    for (const el of page.querySelectorAll("text")) {
      doc.setFont(el.getAttribute("font-family") || "Studio", "normal");
      const font = doc.getFont().metadata as unknown as {
        characterToGlyph: (code: number) => number;
      };
      if (
        [...(el.textContent || "")].some(
          (c) => !font.characterToGlyph(c.codePointAt(0)!),
        )
      )
        throw Error("Missing font glyph on page " + (i + 1));
    }
    doc.setFont("Studio");
    await doc.svg(page, { width, height });
  }
  if (doc.getNumberOfPages() !== sheets.length)
    throw Error("Missing PDF pages");
  const bytes = new Uint8Array(doc.output("arraybuffer"));
  const raw = new TextDecoder("latin1").decode(bytes);
  if (
    !raw.includes("/FontFile2") ||
    raw.match(/\/Type \/FontDescriptor\b/g)?.length !==
      raw.match(/\/FontFile2 \d+ 0 R/g)?.length ||
    /\/BaseFont \/(?!Studio(?:Title)?\s)/.test(raw) ||
    /\/BaseFont\s*\/(Helvetica|Times|Courier)|\/SMask\b|\/(ca|CA) 0\./.test(raw)
  )
    throw Error("Check embedded fonts and transparency");
  return bytes;
}
export async function flat(
  wrap: Sheet,
  g: Geometry,
  front: boolean,
  files: string[],
) {
  const svg = wrap.svg.cloneNode(true) as SVGSVGElement;
  const style = document.createElementNS(svg.namespaceURI, "style");
  style.textContent = files
    .map(
      (file, i) =>
        "@font-face{font-family:" +
        (i ? "StudioTitle" : "Studio") +
        ";src:url(data:font/ttf;base64," +
        file +
        ")}",
    )
    .join("");
  svg.prepend(style);
  const canvas = document.createElement("canvas");
  canvas.width = g.w * 144;
  canvas.height = g.h * 144;
  svg.setAttribute(
    "viewBox",
    [(0.125 + (front ? g.w + g.spine : 0)) * 72, 9, g.w * 72, g.h * 72].join(
      " ",
    ),
  );
  svg.setAttribute("width", String(canvas.width));
  svg.setAttribute("height", String(canvas.height));
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    }),
  );
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error("PNG failed")))),
    );
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}
