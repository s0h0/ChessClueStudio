import { zipSync, strToU8 } from "fflate";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import { margins, inkLabels } from "./kdp";
import { flat, fonts, pdf } from "./pdf";
import type { Snapshot } from "./preflight";
const json = (v: unknown) => JSON.stringify(v, null, 2);
export function html(v: unknown) {
  return (
    '<!doctype html><meta charset="utf-8"><title>ChessClue · KDP</title><pre style="white-space:pre-wrap">' +
    json(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;") +
    "</pre>"
  );
}
export async function archive(
  snapshot: Snapshot,
  release: boolean,
  current: string,
) {
  const { plan, wrap, sheets, b, report } = snapshot;
  if (current !== report.revision || (release && !report.eligible))
    throw Error("Validate the current edition first");
  const files = await fonts(),
    {
      metadata,
      selection,
      source,
      automatic,
      suggestionsAccepted,
      ...profile
    } = b;
  const mode = release ? "release candidate" : "DRAFT";
  const listing = {
    ...metadata,
    unconfirmedSuggestions: suggestionsAccepted ? [] : (automatic ?? []),
    language: b.language,
    isbnStatus:
      metadata.isbnMode === "kdp-free" && !metadata.isbn
        ? "assign-in-kdp"
        : metadata.isbn
          ? "provided"
          : "pending",
  };
  const spec = {
    ...profile,
    ...plan.g,
    margins: {
      recto: margins(plan.g, 1),
      verso: margins(plan.g, 2),
      origin: "PDF edges, with binding at trim",
    },
    trim: { width: plan.g.w, height: plan.g.h },
    interiorBleed: b.bleed ? 0.125 : 0,
    colour:
      b.ink === "black"
        ? "Neutral grayscale values (RGB/gray), RGB wrap. No ICC, CMYK or PDF/X assurance."
        : "RGB color interior and wrap; project board colors and semantic palette preserved. No ICC, CMYK or PDF/X assurance.",
    answerPlacement: b.plan === "A1" ? "sectioned" : (b.quizLayout ?? "facing"),
    assets: "Vector only. PNG previews are not print masters.",
  };
  const result = {
    mode,
    ...report,
    technical:
      "Page sizes, count and embedded fonts checked. Inspect final PDF visually before upload.",
  };
  const payload: Record<string, Uint8Array> = {
    "interior.pdf": await pdf(sheets, files),
    "cover-wrap.pdf": await pdf([wrap], files),
    "cover-front.png": await flat(wrap, plan.g, true, files),
    "cover-back.png": await flat(wrap, plan.g, false, files),
    "metadata.json": strToU8(json(listing)),
    "metadata.html": strToU8(html(listing)),
    "print-spec.json": strToU8(json(spec)),
    "preflight.json": strToU8(json(result)),
    "preflight-report.html": strToU8(html(result)),
    "upload-checklist.md": strToU8(
      [
        `# ${mode} · Local handoff only`,
        "- [ ] Resolve all findings in preflight-report.html (" +
          report.blockers.length +
          " blockers). Do not submit a draft.",
        "- [ ] Enter metadata from metadata.html manually. Verify ISBN, rights, territories, disclosures and pricing.",
        ...report.warnings.map((w) => "- [ ] " + w),
        `- [ ] Paperback · ${b.language} · ${plan.g.w} × ${plan.g.h} in · ${inkLabels[b.ink]} · ${b.bleed ? "bleed" : "no bleed"} · ${b.finish} · ${plan.g.pages} pages`,
        ...(b.plan === "Q1" && b.quizLayout === "turn"
          ? [
              "- [ ] Confirm every question is on an odd right-hand page and its solution on the following even reverse page. Print duplex, flip on the long edge; no booklet imposition.",
            ]
          : []),
        "- [ ] Upload interior.pdf and cover-wrap.pdf only. Choose KDP barcode placement. PNGs are previews.",
        "- [ ] Approve physical proof separately before publication.",
      ].join("\n"),
    ),
  };
  const manifest = {
    schema: 1,
    exporter: "ChessClue KDP 1",
    mode,
    publication: b.id,
    source,
    sourceVersion: 2,
    selection,
    refs: plan.refs,
    pages: plan.pages,
    revision: report.revision,
    assets: [
      b.artwork,
      "Studio Diagram / Piece",
      "DejaVu Sans regular and bold",
      metadata.assetProvenance,
    ],
    reproducibility:
      "Stable source, order and geometry. PDF IDs, timestamps, browser rendering and ZIP dates may vary.",
    sha256: Object.fromEntries(
      Object.entries(payload).map(([name, data]) => [
        name,
        bytesToHex(sha256(data)),
      ]),
    ),
  };
  payload["manifest.json"] = strToU8(json(manifest));
  return new Blob([new Uint8Array(zipSync(payload, { level: 1 }))], {
    type: "application/zip",
  });
}
