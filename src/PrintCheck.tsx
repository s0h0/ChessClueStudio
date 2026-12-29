import { useState } from "react";
import { save } from "./exchange";
import { inspectBatch } from "./preflight";
import type { PrintEntry } from "./printBatch";
import { parse, type Project } from "./model";
import { audit } from "./quality/audit";

type Props = {
  p: Project;
  batch: PrintEntry[];
  lang: string;
  decks: string[];
  mode: string;
  only: boolean;
  run: (fn: () => Promise<void>) => void;
};
export function PrintCheck({ p, batch, lang, decks, mode, only, run }: Props) {
  const [report, setReport] = useState<{
    project: Project;
    key: string;
    errors: Awaited<ReturnType<typeof inspectBatch>>;
  }>();
  const key = JSON.stringify([
    decks,
    lang,
    mode,
    only,
    batch.map(({ card, deck }) => [deck, card.id]),
  ]);
  const errors =
    report?.project === p && report.key === key ? report.errors : undefined;
  function check(download: boolean) {
    run(async () => {
      parse(p);
      const errors = await inspectBatch(p, batch, lang, mode);
      if (only && batch.length)
        for (const f of audit(p).findings)
          if (f.severity === "blocker")
            errors.push({
              card: f.entity,
              problem: "Project curriculum · " + f.evidence,
            });
      setReport({ project: p, key, errors });
      if (errors.length)
        throw Error(
          errors.length +
            " export issue(s). " +
            errors[0].card +
            " · " +
            errors[0].problem +
            ". See validation report.",
        );
      if (download)
        try {
          await (await import("./pdf")).proof(p, batch, lang, mode);
        } catch (error) {
          setReport({
            project: p,
            key,
            errors: [
              {
                card: "PDF",
                problem:
                  error instanceof Error ? error.message : "Generation failed",
              },
            ],
          });
          throw error;
        }
    });
  }
  return (
    <>
      {!decks.length && <p>Select at least one deck.</p>}
      {decks.length > 0 && only && !batch.length && (
        <p>
          No approved cards match. Uncheck Approved only to validate drafts.
        </p>
      )}
      <div className="actions">
        <button onClick={() => check(false)}>Validate batch</button>
        <button
          className="primary"
          disabled={!batch.length}
          onClick={() => check(true)}
        >
          Export PDF proof
        </button>
      </div>
      {errors && (
        <section aria-label="Validation report">
          <p>
            {batch.length} cards · {errors.length} export issues
          </p>
          {errors.length > 0 && (
            <>
              <button
                onClick={() =>
                  save(
                    new Blob(
                      [
                        JSON.stringify(
                          {
                            deck: decks.length === 1 ? decks[0] : undefined,
                            decks,
                            lang,
                            mode,
                            only,
                            cards: batch.map(({ card }) => card.id),
                            editions: batch.map(({ deck, card }) => [
                              deck,
                              card.id,
                            ]),
                            errors,
                          },
                          null,
                          2,
                        ),
                      ],
                      { type: "application/json" },
                    ),
                    "Studio-errors.json",
                  )
                }
              >
                Download error report (private JSON)
              </button>
              <ol
                tabIndex={0}
                style={{
                  maxHeight: "20rem",
                  overflow: "auto",
                  overflowWrap: "anywhere",
                }}
              >
                {errors.map(({ card, problem }, i) => (
                  <li key={i}>
                    <strong>{card}</strong> · {problem}
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}
    </>
  );
}
