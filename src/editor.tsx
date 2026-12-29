import { isStory } from "./a6";
import { CardFeedback } from "./feedback";
import { Field, BoardTools, ImageField } from "./controls";
import {
  scene,
  newEdition,
  effects,
  reviews,
  uid,
  issues,
  type Card,
  type Project,
} from "./model";
import { face } from "./layout";
import { useState } from "react";
export const levels = [1, 2, 3, 4, 5];
export function Editor({
  p,
  c,
  lang,
  change,
  stale,
  blockers,
  review,
}: {
  p: Project;
  c: Card;
  lang: string;
  change: (f: (card: Card) => void, preserve?: boolean) => void;
  stale?: boolean;
  blockers?: string[];
  review: boolean;
}) {
  const ratings =
    c.kind === "knowledge" &&
    c.legacy?.QuestionType === "Text" &&
    c.legacy.Difficulty === "0"
      ? [0, ...levels]
      : levels;
  const [zoom, set] = useState(100),
    [guides, show] = useState(false),
    [selected, select] = useState("");
  const deck =
    c.editions.find((e) => e.deck === selected)?.deck ||
    c.editions[0]?.deck ||
    "";
  const sides = [false, true].map((b) => face(c, p, lang, deck, b, guides));
  const errors = [...(blockers ?? issues(c, p))];
  if (
    c.editions.some((e) =>
      p.languages.some((l) =>
        [false, true].some((b) => face(c, p, l, e.deck, b).overflow),
      ),
    )
  )
    errors.push("Text or artwork exceeds safe area in an edition");
  const complete = reviews.every((r) => c.checks.includes(r));
  return (
    <div className="work">
      <div className="form panel">
        <h2>
          {c.kind} · {c.id}
        </h2>
        <details open={!review}>
          <summary>Content · {lang.toUpperCase()}</summary>
          {(["question", "answer", "explanation"] as const)
            .filter((k) => c.kind !== "creative" || k !== "answer")
            .map((k, i) => (
              <Field
                key={k}
                label={
                  isStory(c)
                    ? ["Story front", "Story back", "Story note"][i]
                    : c.kind === "rules"
                      ? [
                          "How to play (6 lines, heading – text)",
                          "Game modes (5 lines, heading – text)",
                          "Final test",
                        ][i]
                      : c.kind === "creative"
                        ? k === "question"
                          ? "Creative prompt"
                          : "Example caption"
                        : (c.action
                            ? ["Title", "Effect", "Additional rules"]
                            : ["Question", "Answer", "Explanation"])[i]
                }
                area
                value={c[k][lang] || ""}
                edit={(v) => change((d) => (d[k][lang] = v))}
              />
            ))}
          <small>
            Style spans with [focus|text]. Use the same roles across
            translations.
          </small>
          {c.action &&
            Object.entries(c.action).map(([k, v]) => (
              <Field
                key={k}
                label={k}
                value={v}
                options={k === "effect" ? effects : undefined}
                edit={(value) =>
                  change((d) => Object.assign(d.action!, { [k]: value }))
                }
              />
            ))}
          {!c.action && c.kind !== "rules" && (
            <>
              {c.options.map((o, i) => (
                <div key={o.id} className="inset">
                  <Field
                    label={"Choice " + (i + 1)}
                    value={o.text[lang] || ""}
                    edit={(v) => change((d) => (d.options[i].text[lang] = v))}
                  />
                  <ImageField
                    label="Choice image"
                    value={o.image}
                    edit={(v) => change((d) => (d.options[i].image = v))}
                  />
                  <label>
                    <input
                      type="checkbox"
                      checked={o.correct}
                      onChange={() =>
                        change((d) => (d.options[i].correct = !o.correct))
                      }
                    />{" "}
                    Correct
                  </label>
                  <button onClick={() => change((d) => d.options.splice(i, 1))}>
                    Remove choice
                  </button>
                </div>
              ))}
              {c.kind === "creative" ? (
                <p>
                  One point for sharing an idea. Add a back image as
                  inspiration.
                </p>
              ) : (
                <button
                  onClick={() =>
                    change((d) =>
                      d.options.push({ id: uid(), text: {}, correct: false }),
                    )
                  }
                >
                  + Choice
                </button>
              )}
              {c.hints.map((h, i) => (
                <div className="row" key={i}>
                  <Field
                    label={"Hint " + (i + 1)}
                    value={h[lang] || ""}
                    edit={(v) => change((d) => (d.hints[i][lang] = v))}
                  />
                  <button onClick={() => change((d) => d.hints.splice(i, 1))}>
                    Remove
                  </button>
                </div>
              ))}
              <div className="row">
                <button onClick={() => change((d) => d.hints.push({}))}>
                  + Hint
                </button>
                <Field
                  label="Hints on front"
                  options={[0, 1, 2, 3]}
                  value={c.visible}
                  edit={(v) => change((d) => (d.visible = +v))}
                />
              </div>
              {(["visual", "solutionVisual"] as const).map((key) => {
                const visual = c[key];
                if (!visual) return null;
                return (
                  <fieldset key={key}>
                    <legend>
                      {key === "visual" ? "Front" : "Back"} · {visual.type}
                    </legend>
                    {(visual.type === "pieces" || visual.type === "matching") &&
                      visual.items.map((item, i) => (
                        <Field
                          key={i}
                          label={item.piece + " · " + (i + 1)}
                          value={item.caption[lang] || ""}
                          edit={(value) =>
                            change((d) => {
                              const v = d[key];
                              if (
                                v?.type === "pieces" ||
                                v?.type === "matching"
                              )
                                v.items[i].caption[lang] = value;
                            })
                          }
                        />
                      ))}
                    {visual.type === "grid" && (
                      <Field
                        area
                        label="Letters · 8 × 8"
                        value={visual.letters[lang] || ""}
                        edit={(value) =>
                          change((d) => {
                            const v = d[key];
                            if (v?.type === "grid") v.letters[lang] = value;
                          })
                        }
                      />
                    )}
                    <button onClick={() => change((d) => delete d[key])}>
                      Remove illustration
                    </button>
                  </fieldset>
                );
              })}
              <ImageField
                label="Front image"
                value={c.picture}
                edit={(v) => change((d) => (d.picture = v))}
              />
              <ImageField
                label="Back image"
                value={c.reverse}
                edit={(v) => change((d) => (d.reverse = v))}
              />
              <Field
                label="Source / image license"
                value={c.source}
                edit={(v) => change((d) => (d.source = v))}
              />
              <Field
                label="Fact checked as of"
                value={c.asOf}
                type="date"
                edit={(v) => change((d) => (d.asOf = v))}
              />
            </>
          )}
        </details>
        {!c.action && c.kind !== "rules" && (
          <>
            <details>
              <summary>Chessboards & annotations</summary>
              {(["front", "back"] as const).map((side) => (
                <div key={side}>
                  <h3>{side}</h3>
                  {c[side].map((b, i) => (
                    <div key={i}>
                      <BoardTools
                        b={b}
                        p={p}
                        edit={(patch) =>
                          change((d) => Object.assign(d[side][i], patch))
                        }
                      />
                      <button
                        onClick={() => change((d) => d[side].splice(i, 1))}
                      >
                        Remove board
                      </button>
                      {side === "front" && (
                        <button
                          onClick={() =>
                            change((d) => d.back.push(structuredClone(b)))
                          }
                        >
                          Copy to back
                        </button>
                      )}
                    </div>
                  ))}
                  <button onClick={() => change((d) => d[side].push(scene()))}>
                    + {side} diagram
                  </button>
                </div>
              ))}
              <Field
                label="Accepted first move · SAN"
                value={c.move}
                edit={(v) => change((d) => (d.move = v))}
              />
            </details>
            <details>
              <summary>Curriculum & difficulty</summary>
              {(["module", "objective", "prerequisites"] as const).map((k) => (
                <Field
                  key={k}
                  label={k}
                  value={c[k]}
                  edit={(v) =>
                    change((d) => {
                      if (
                        k === "objective" &&
                        d.kind !== "rules" &&
                        !d.action &&
                        (v === "Abschluss" || d.objective === "Abschluss")
                      ) {
                        for (const e of d.editions)
                          if (e.deck.startsWith("mini-")) {
                            e.points = 1;
                            if (v === "Abschluss") delete e.practiceStars;
                            else e.practiceStars = 1;
                          }
                      }
                      d[k] = v;
                    })
                  }
                />
              ))}
              <div className="row">
                <Field
                  label="Difficulty"
                  value={c.difficulty}
                  options={ratings}
                  edit={(v) => change((d) => (d.difficulty = +v))}
                />
                <Field
                  label="Stage"
                  value={c.stage}
                  options={["", "P1", "P2", "P3", "P4", "P5"]}
                  edit={(v) => change((d) => (d.stage = v as Card["stage"]))}
                />
              </div>
            </details>
          </>
        )}
        <details>
          <summary>Decks & rewards</summary>
          {p.decks.map((d) => {
            const i = c.editions.findIndex((e) => e.deck === d.id);
            return (
              <div key={d.id} className="inset">
                <label>
                  <input
                    type="checkbox"
                    checked={i >= 0}
                    onChange={() =>
                      change((a) =>
                        i >= 0
                          ? a.editions.splice(i, 1)
                          : a.editions.push(
                              newEdition(d.id, c.kind, c.objective),
                            ),
                      )
                    }
                  />
                  {d.name}
                </label>
                {i >= 0 && !c.action && c.kind !== "rules" && (
                  <div className="row">
                    {(
                      [
                        "level",
                        c.editions[i].practiceStars === undefined
                          ? "points"
                          : "practiceStars",
                      ] as const
                    ).map((k) => (
                      <Field
                        key={k}
                        label={
                          k === "practiceStars" ? "Übungssterne" : "Deck " + k
                        }
                        options={
                          (c.kind === "creative" ||
                            (d.id.startsWith("mini-") &&
                              c.objective === "Abschluss")) &&
                          k !== "level"
                            ? [1]
                            : ratings
                        }
                        value={c.editions[i][k]!}
                        edit={(v) => change((a) => (a.editions[i][k] = +v))}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </details>
        {c.legacy && (
          <details>
            <summary>Legacy mapping</summary>
            <pre>{JSON.stringify(c.legacy, null, 2)}</pre>
            <label>
              <input
                type="checkbox"
                checked={c.mapped}
                onChange={() => change((d) => (d.mapped = !c.mapped))}
              />{" "}
              Source mapping complete
            </label>
          </details>
        )}
        <details open={review}>
          <summary>Independent review · {c.checks.length}/5</summary>
          {stale && (
            <button onClick={() => change(() => {}, true)}>
              Clear stale reviews
            </button>
          )}
          {reviews.map((r) => (
            <label key={r}>
              <input
                type="checkbox"
                disabled={stale}
                checked={c.checks.includes(r)}
                onChange={() =>
                  change((d) => {
                    d.approved = false;
                    d.checks = d.checks.includes(r)
                      ? d.checks.filter((x) => x !== r)
                      : [...d.checks, r];
                  }, true)
                }
              />
              {r} reviewed
            </label>
          ))}
          <button
            className="primary"
            disabled={!c.approved && (!complete || errors.length > 0)}
            onClick={() => change((d) => (d.approved = !c.approved), true)}
          >
            {c.approved ? "Reopen" : "Approve card"}
          </button>
        </details>
      </div>
      <section className="preview">
        <div className="row">
          <label>
            Edition
            <select value={deck} onChange={(e) => select(e.target.value)}>
              {p.decks
                .filter((d) => c.editions.some((e) => e.deck === d.id))
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
            </select>
          </label>
          <Field
            label="Zoom %"
            value={zoom}
            options={[75, 100, 125, 150, 200]}
            edit={(v) => set(+v)}
          />
          <label>
            <input
              type="checkbox"
              checked={guides}
              onChange={() => show(!guides)}
            />{" "}
            Guides
          </label>
        </div>
        <div className="faces">
          {sides.map((side, i) => (
            <div key={i} style={{ width: zoom * 2.65 }}>
              {side.svg}
              <small>{i ? "BACK" : "FRONT"}</small>
            </div>
          ))}
        </div>
        <CardFeedback id={c.id} lang={lang} />
        <div
          className={"panel " + (errors.length ? "warn" : "")}
          aria-live="polite"
        >
          {errors.length
            ? errors.map((e) => <div key={e}>• {e}</div>)
            : "Automated checks passed · verify content and proof manually"}
        </div>
      </section>
    </div>
  );
}
