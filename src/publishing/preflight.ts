import { rules } from "./kdp";
import { audit, hash, version } from "../quality/audit";
import { issues, type Project, type Card } from "../model";
import { originalOpacity } from "../annotations";
import {
  publication,
  reconcile,
  metadataIssues,
  type BookPublication,
} from "./model";
import { paginate } from "./paginate";
import { cover, interior } from "./composition";

export function unsupportedFormat(c: Card) {
  if (c.kind === "rules") return "Rules and story inserts are not exercises";
  if (
    c.kind === "action" ||
    c.action ||
    c.kind === "image" ||
    c.picture ||
    c.reverse ||
    c.visual ||
    c.solutionVisual ||
    c.options.some((o) => o.image || o.pieces)
  )
    return "Unsupported action or illustration";
  for (const back of [false, true])
    if (
      (back ? c.back : c.front).some(
        (board, i) =>
          Object.keys(originalOpacity(c.legacy, board, back, i)).length,
      )
    )
      return "Unsupported translucent pieces";
}

export function checkContent(c: Card, p: Project, b: BookPublication) {
  const l = b.language;
  if (!p.languages.includes(l)) throw Error("Missing edition " + l);
  const reason = unsupportedFormat(c);
  if (reason) throw Error(c.id + " · " + reason);
  const normalize = (text: string) =>
    text
      .replace(/\[[a-z]+\|([^\]]+)\]/g, "$1")
      .trim()
      .toLowerCase()
      .replace(/[.!?]+$/, "");
  const answer = normalize(c.answer[l] ?? "");
  const visible = [c.question, ...c.hints.slice(0, c.visible)].map((t) =>
    normalize(t[l] ?? ""),
  );
  if (
    answer &&
    visible.some(
      (t) =>
        t === answer || (/^[a-h][1-8]$/.test(answer) && t.includes(answer)),
    )
  )
    throw Error(c.id + " · Answer exposed on question page");
  const errors = issues(c, { ...p, languages: [l] }).filter(
    (e) => !/^Specify module|^Review unrated|^Add a verifiable/.test(e),
  );
  if (errors.length) throw Error(c.id + " · " + errors.join(" · "));
}
// Source approvals depend on the original decks. Check the book order separately.
export function orderIssues(cards: Card[], p: Project) {
  const deck = p.decks[0];
  const ordered = {
    ...p,
    decks: [deck],
    cards: cards.map((c, order) => ({
      ...c,
      editions: [{ ...c.editions[0], deck: deck.id, order }],
    })),
  };
  return audit(ordered)
    .findings.filter(
      (f) =>
        ["schema", "prior", "sequence", "jump", "cycle"].includes(f.rule) ||
        f.rule.startsWith("requires-"),
    )
    .map((f) => f.entity + " · " + f.evidence + " · " + f.recommendation);
}
export const revision = (b: BookPublication, p: Project, review = "") =>
  hash([b, hash(p), version, rules.version, review]);
export async function inspect(
  input: BookPublication,
  p: Project,
  review: string,
) {
  const b = publication.parse(input),
    cards = reconcile(b, p);
  cards.forEach((c) => checkContent(c, p, b));
  const plan = paginate(b, cards);
  await Promise.all(
    ["Studio", "StudioTitle"].map(async (font) => {
      if (!(await document.fonts.load("14px " + font)).length)
        throw Error("Load " + font + " before preview");
    }),
  );
  const wrap = cover(b, plan.g);
  const sheets = plan.pages.map((page) => {
    try {
      return interior(b, p, cards, plan, page);
    } catch (e) {
      throw Error(
        "Page " +
          page.physical +
          " " +
          page.items.map((i) => cards[i].id).join(", ") +
          " · " +
          String(e),
      );
    }
  });
  const blockers = [...metadataIssues(b.metadata), ...orderIssues(cards, p)];
  if (b.automatic?.length && !b.suggestionsAccepted)
    blockers.push(
      "Review and accept draft metadata suggestions before release",
    );
  if (!review.trim())
    blockers.push(
      "Record independent review of the selected sequence, answers, rights and cover template",
    );
  const qa = audit(p);
  const evidence = cards.map((c, i) => {
    const approved =
      c.approved &&
      !!c.reviewFingerprint &&
      c.reviewFingerprint === qa.fingerprints.get(c.id);
    const failures = qa.findings.filter(
      (f) =>
        f.severity === "blocker" &&
        (f.scope === "project" ||
          (f.scope === "exercise" && f.entity === c.id) ||
          (f.scope === "objective" && f.entity === c.objective)),
    );
    if (!approved || failures.length)
      blockers.push(
        c.id +
          " · Resolve Studio checks and obtain current approval " +
          failures.map((f) => f.rule).join(", "),
      );
    return {
      ...plan.refs[i],
      approved,
      fingerprint: qa.fingerprints.get(c.id),
    };
  });
  const warnings = [
    "Verify marketplace, price, category paths, AI declarations and rights in KDP.",
    "Compare final calculator template, barcode and margins. Check both PDFs in Previewer and order a physical proof. RGB print conversion is unverified.",
  ];
  if (b.metadata.isbnMode === "kdp-free" && !b.metadata.isbn)
    warnings.push("Assign free ISBN in KDP. No ISBN printed.");
  if (plan.pages.some((p) => p.kind === "notes"))
    warnings.push(
      "Practice notes added to meet the selected ink type's minimum page count. Review low-content classification.",
    );
  const report = {
    revision: revision(b, p, review),
    review,
    policy: version,
    evidence,
    blockers,
    warnings,
    eligible: !blockers.length,
  };
  return { b, plan, wrap, sheets, report };
}
export type Snapshot = Awaited<ReturnType<typeof inspect>>;
