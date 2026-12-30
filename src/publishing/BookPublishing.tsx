import { prompts, prefill, editMetadata } from "./defaults";
import { questionLabel } from "../language";
import { useState, useMemo, useRef } from "react";
import { hash } from "../quality/audit";
import { save } from "../exchange";
import { encryptJSON, decryptJSON } from "../vault";
import type { Project } from "../model";
import {
  listing,
  newBook,
  publication,
  required,
  type BookPublication,
  type Metadata,
} from "./model";
import {
  inspect,
  revision,
  unsupportedFormat,
  type Snapshot,
} from "./preflight";
import { archive } from "./export";
import type { Sheet } from "./composition";
import "./book.css";
import { inkLabels } from "./kdp";

function Preview({ sheet, label }: { sheet: Sheet; label: string }) {
  const svg = sheet.svg;
  const description = Array.from(
    svg.querySelectorAll("text,[aria-label]"),
    (el) => el.getAttribute("aria-label") || el.textContent,
  ).join(" · ");
  return (
    <div
      aria-description={description}
      role="img"
      aria-label={label}
      ref={(node) => {
        node?.replaceChildren(svg);
      }}
    />
  );
}
const labels: Partial<Record<keyof Metadata, string>> = {
  contributorsAndRoles: "Contributors and roles",
  isbnMode: "ISBN mode",
  isbn: "ISBN-13",
  keywords: "Keywords · one per line (7)",
  categories: "Category paths · one per line (3)",
  aiImages: "AI-generated images",
  aiText: "AI-generated text",
  aiTranslation: "AI-generated translation",
  assetProvenance: "Asset credits and AI details per asset",
  lowContent: "Low-content book",
  frontCaption: "Front caption",
  backDescription: "Back description",
  learningOutcomes: "Back learning outcomes",
};
export default function BookPublishing({
  p,
  book,
  update,
  run,
}: {
  p: Project;
  book?: BookPublication;
  update: (value: BookPublication) => void;
  run: (fn: () => Promise<void>) => void;
}) {
  const initial = useMemo(() => newBook(p), [p]),
    b = book ?? initial,
    m = b.metadata;
  const [result, setResult] = useState<Snapshot>(),
    [page, go] = useState(1),
    [error, fail] = useState(""),
    [review, record] = useState("");
  const pass = useRef<HTMLInputElement>(null);
  const source = initial.source;
  const { cards, available, goals, excluded, titles, questions } =
    useMemo(() => {
      const cards = new Map(
        p.cards.map((c) => [c.id, { id: c.id, digest: hash(c) }]),
      );
      const available: BookPublication["selection"] = [];
      const goals = new Map<string, string[]>();
      const titles = new Map(p.decks.map((d) => [d.id, d.name]));
      const questions = new Map(p.cards.map((c) => [c.id, c.question]));
      const excluded = new Map<string, string>();
      for (const card of p.cards) {
        const reason = unsupportedFormat(card);
        if (reason) {
          excluded.set(card.id, reason);
          continue;
        }
        available.push(cards.get(card.id)!);
        const ids = goals.get(card.module) ?? [];
        ids.push(card.id);
        goals.set(card.module, ids);
      }
      return { cards, available, goals, excluded, titles, questions };
    }, [p]);
  const mismatch =
    source !== b.source ||
    b.selection.some((s) => cards.get(s.id)?.digest !== s.digest);
  const selected = new Set(b.selection.map((s) => s.id));
  const [announcement, announce] = useState("");
  const current = useMemo(
    () =>
      result && result.report.revision === revision(b, p, review)
        ? result
        : undefined,
    [result, b, p, review],
  );
  function replaceBook(value: BookPublication) {
    announce("");
    update(value);
    setResult(undefined);
    record("");
    fail("");
  }
  function change(fields: Partial<BookPublication>) {
    replaceBook({ ...b, ...fields });
  }
  function task(fn: () => Promise<void>) {
    fail("");
    run(async () => {
      try {
        await fn();
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Book export failed";
        fail(msg);
        throw Error(msg);
      }
    });
  }
  function select(
    label: string,
    value: string,
    values: readonly (string | { value: string; label: string })[],
    edit: (value: string) => void,
  ) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => edit(e.target.value)}>
          {values.map((v) => (
            <option
              key={typeof v === "string" ? v : v.value}
              value={typeof v === "string" ? v : v.value}
            >
              {typeof v === "string" ? v : v.label}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function field(k: keyof Metadata) {
    const label =
      (labels[k] ?? k.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())) +
      (required.some((v) => v === k) ? " *" : "");
    const edit = (value: string) => change(editMetadata(b, k, value));
    const schema = listing.shape[k];
    const suggestion = b.automatic?.includes(k) ? "suggestion-" + k : undefined;
    return (
      <div key={k}>
        {"options" in schema ? (
          select(label, m[k], schema.options, edit)
        ) : (
          <label>
            {label}
            {[
              "description",
              "categories",
              "keywords",
              "assetProvenance",
              "backDescription",
              "learningOutcomes",
            ].includes(k) ? (
              <textarea
                rows={3}
                aria-describedby={suggestion}
                placeholder={prompts[k]}
                value={m[k]}
                onChange={(e) => edit(e.target.value)}
              />
            ) : (
              <input
                aria-describedby={suggestion}
                placeholder={prompts[k]}
                value={m[k]}
                onChange={(e) => edit(e.target.value)}
              />
            )}
          </label>
        )}
        {suggestion && (
          <small id={suggestion}>
            {b.suggestionsAccepted ? "Accepted suggestion" : "Draft suggestion"}
          </small>
        )}
      </div>
    );
  }
  function move(i: number, j: number) {
    const selection = b.selection.slice();
    selection.splice(j, 0, ...selection.splice(i, 1));
    change({ selection });
    announce(b.selection[i].id + " · " + (j + 1) + " / " + selection.length);
  }
  return (
    <div className="publication">
      <p>
        Local paperback · left to right · {inkLabels[b.ink]} · vector boards and
        text. Save before closing or switching projects. No autosave.
      </p>
      <div className="book-grid">
        {select(
          "Plan · Q1 quiz / A1 workbook (8.5 × 11 in)",
          b.plan,
          ["Q1", "A1"],
          (plan) =>
            change(
              prefill(b, {
                plan: plan as BookPublication["plan"],
                language: b.language,
              }),
            ),
        )}
        {b.plan === "Q1" &&
          select(
            "Quiz trim size",
            b.quizTrim ?? "6x9",
            [
              { value: "5x8", label: "5 × 8 in · 12.7 × 20.32 cm" },
              { value: "5.5x8.5", label: "5.5 × 8.5 in · 13.97 × 21.59 cm" },
              { value: "6x9", label: "6 × 9 in · 15.24 × 22.86 cm" },
            ],
            (quizTrim) =>
              change(
                prefill(b, {
                  plan: b.plan,
                  language: b.language,
                  quizTrim: quizTrim as BookPublication["quizTrim"],
                }),
              ),
          )}
        {b.plan === "Q1" &&
          select(
            "Quiz answer placement",
            b.quizLayout ?? "facing",
            [
              {
                value: "turn",
                label: "Turn the page · question right, answer on reverse",
              },
              {
                value: "facing",
                label: "Facing pages · cover the answer on the right",
              },
            ],
            (quizLayout) =>
              change(
                prefill(b, {
                  plan: b.plan,
                  language: b.language,
                  quizLayout: quizLayout as BookPublication["quizLayout"],
                }),
              ),
          )}
        {select(
          "Interior ink",
          b.ink,
          Object.entries(inkLabels).map(([value, label]) => ({ value, label })),
          (ink) =>
            change(
              prefill(b, {
                plan: b.plan,
                language: b.language,
                ink: ink as BookPublication["ink"],
              }),
            ),
        )}
        {select("Edition language", b.language, ["en", "de"], (language) =>
          change(
            prefill(b, { language: language as "en" | "de", plan: b.plan }),
          ),
        )}
        {select("Cover finish", b.finish, ["matte", "glossy"], (finish) =>
          change({ finish: finish as BookPublication["finish"] }),
        )}
        {select(
          "Spine copy",
          b.spine,
          ["off", "title", "title and author"],
          (spine) => change({ spine: spine as BookPublication["spine"] }),
        )}
        <label>
          <input
            type="checkbox"
            checked={b.bleed}
            onChange={(e) => change({ bleed: e.target.checked })}
          />{" "}
          Interior bleed
        </label>
      </div>
      {b.plan === "Q1" && b.quizLayout === "turn" && (
        <p>
          One question per right-hand page, its solution on the reverse.{" "}
          {b.selection.length} cards = {b.selection.length * 2}{" "}
          question/solution pages, plus introduction and index.
          {b.selection.length >= 295 &&
            b.ink === "standard-color" &&
            " Standard color allows up to 600 pages; choose premium color or reduce the selection if the final count exceeds this limit."}
        </p>
      )}
      <details open>
        <summary>1 · Exercises ({b.selection.length})</summary>
        {mismatch && (
          <div role="alert">
            Source mismatch. Review changed or missing exercises below.
            <button
              disabled={b.selection.some((s) => !cards.has(s.id))}
              onClick={() =>
                change({
                  source,
                  selection: b.selection.map((s) => cards.get(s.id)!),
                })
              }
            >
              Rebind selection to current project
            </button>
          </div>
        )}
        {excluded.size > 0 && (
          <details>
            <summary>{excluded.size} cards unavailable for KDP</summary>
            <ul className="book-scroll">
              {[...excluded].map(([id, reason]) => (
                <li key={id}>
                  {id} · {reason}
                </li>
              ))}
            </ul>
          </details>
        )}
        {b.selection.some(({ id }) => excluded.has(id)) && (
          <div role="alert">
            This saved selection includes cards unavailable for KDP.
            <button
              onClick={() =>
                change({
                  selection: b.selection.filter(({ id }) => !excluded.has(id)),
                })
              }
            >
              Remove unavailable cards
            </button>
          </div>
        )}
        <div className="book-grid">
          <fieldset className="book-scroll">
            <legend>Lernziele · Learning goals</legend>
            {[...goals].map(([goal, ids]) => {
              const title = titles.get(goal.replace(/^M(\d+)$/, "mini-$1"));
              const count = ids.filter((id) => selected.has(id)).length;
              return (
                <label key={goal}>
                  <input
                    type="checkbox"
                    disabled={mismatch}
                    checked={count === ids.length}
                    ref={(node) => {
                      if (node)
                        node.indeterminate = count > 0 && count < ids.length;
                    }}
                    onChange={(e) => {
                      const group = new Set(ids);
                      change({
                        selection: e.target.checked
                          ? [
                              ...b.selection,
                              ...ids
                                .filter((id) => !selected.has(id))
                                .map((id) => cards.get(id)!),
                            ]
                          : b.selection.filter((s) => !group.has(s.id)),
                      });
                    }}
                  />{" "}
                  {goal || "No learning goal"}
                  {title && " · " + title.replace(/^\d+ · /, "")} ({count}/
                  {ids.length})
                </label>
              );
            })}
          </fieldset>
          <div>
            <button
              disabled={mismatch || !available.length}
              onClick={() => change({ selection: available })}
            >
              Select all in source order (supported only)
            </button>
            <button
              disabled={!b.selection.length}
              onClick={() => change({ selection: [] })}
            >
              Clear selection
            </button>
            <div aria-live="polite">
              {b.selection.length} exercises selected
              {announcement && " · " + announcement}
            </div>
            <ol className="book-scroll">
              {b.selection.map(({ id, digest }, i) => (
                <li key={id}>
                  {id}{" "}
                  {!cards.has(id)
                    ? "Missing"
                    : cards.get(id)?.digest !== digest
                      ? "Changed"
                      : questionLabel(questions.get(id)?.[b.language] || "—")}
                  <button
                    aria-label={"Move up " + id}
                    disabled={!i}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    aria-label={"Move down " + id}
                    disabled={i === b.selection.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  {mismatch && cards.get(id)?.digest !== digest && (
                    <button
                      aria-label={"Remove " + id}
                      onClick={() =>
                        change({
                          selection: b.selection.filter((_, k) => k !== i),
                        })
                      }
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </details>
      <details>
        <summary>2 · Metadata and cover</summary>
        <p>
          * Required for release. Decide all pending fields. A free ISBN may
          await KDP assignment. Enter plain text only, no account, banking or
          tax details.
        </p>
        <p>
          Suggestions follow the plan and language until edited. Recheck your
          own entries when switching editions. The suggested listing and cover
          text is AI-generated. Amazon.de prices exclude VAT and are estimates.
          Check all credits and add sources for your exercises and any
          AI-generated material. Pending and optional hints stay out of print.
        </p>
        <button
          onClick={() =>
            change(prefill(b, { plan: b.plan, language: b.language }, true))
          }
        >
          Prefill empty fields
        </button>
        {!!b.automatic?.length && !b.suggestionsAccepted && (
          <button onClick={() => change({ suggestionsAccepted: true })}>
            Accept suggestions for this edition
          </button>
        )}
        <div className="book-grid">{listing.keyof().options.map(field)}</div>
      </details>
      <details>
        <summary>Encrypted settings</summary>
        <p>
          Includes listing, cover copy, exercise IDs and fingerprints. Keep the
          passphrase separately.
        </p>
        <label>
          Book passphrase · 14+ characters
          <input ref={pass} type="password" autoComplete="new-password" />
        </label>
        <button
          onClick={() =>
            task(async () => {
              save(
                new Blob([
                  await encryptJSON(publication.parse(b), pass.current!.value),
                ]),
                "publication.book",
              );
              pass.current!.value = "";
            })
          }
        >
          Save encrypted settings
        </button>
        <label>
          Open book settings
          <input
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file)
                task(async () => {
                  const loaded = await decryptJSON(
                    await file.text(),
                    pass.current!.value,
                    (v) => publication.parse(v),
                  );
                  replaceBook(loaded);
                  pass.current!.value = "";
                });
            }}
          />
        </label>
      </details>
      <h3>3 · Preview and preflight</h3>
      <label>
        Independent review reference · sequence, answers, rights and cover
        template (required for release)
        <input
          value={review}
          onChange={(e) => {
            record(e.target.value);
            setResult(undefined);
          }}
        />
      </label>
      <button
        onClick={() =>
          task(async () => {
            setResult(undefined);
            const snap = await inspect(b, p, review);
            go(1);
            setResult(snap);
          })
        }
      >
        Validate and preview
      </button>
      {error && <p role="alert">{error}</p>}
      {current && (
        <>
          <p aria-live="polite">
            {current.plan.g.pages} pages · {current.plan.g.width} ×{" "}
            {current.plan.g.height} in · wrap{" "}
            {current.plan.g.wrapWidth.toFixed(5)} × {current.plan.g.wrapHeight}{" "}
            in · spine {(current.plan.g.spine * 25.4).toFixed(3)} mm
          </p>
          <div className="book-grid">
            <div>
              <label>
                Physical page
                <select value={page} onChange={(e) => go(+e.target.value)}>
                  {current.plan.pages.map((a) => (
                    <option key={a.physical} value={a.physical}>
                      {a.physical} · {a.kind}
                    </option>
                  ))}
                </select>
              </label>
              <Preview
                sheet={current.sheets[page - 1]}
                label={"Page " + page}
              />
            </div>
            <div>
              <h4>Back · spine · front</h4>
              <Preview sheet={current.wrap} label="Full cover wrap" />
              <h4>
                {current.report.eligible ? "Release candidate" : "Draft only"}
              </h4>
              <ul>
                {[...current.report.blockers, ...current.report.warnings].map(
                  (s, i) => (
                    <li key={i}>{s}</li>
                  ),
                )}
              </ul>
            </div>
          </div>
          <p>
            Private plaintext ZIP including selected questions, answers, listing
            and review evidence. No upload or print approval.
          </p>
          {[false, true].map((release) => (
            <button
              key={String(release)}
              disabled={release && !current.report.eligible}
              onClick={() =>
                task(async () =>
                  save(
                    await archive(current, release, revision(b, p, review)),
                    release ? "release-candidate.zip" : "draft.zip",
                  ),
                )
              }
            >
              {release
                ? "Download release candidate ZIP"
                : "Download draft ZIP"}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
