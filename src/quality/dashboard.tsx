import { useEffect, useMemo, useRef, useState } from "react";
import { audit, type Snapshot } from "./audit";
import { academy, missions } from "../learning/catalogue";
import type { Project } from "../model";
export function useAudit(p: Project) {
  const last = useRef<Snapshot | undefined>(undefined);
  const report = useMemo(() => audit(p, "studio", [], last.current), [p]);
  useEffect(() => {
    last.current = report;
  }, [report]);
  return {
    report,
    resetAudit: () => {
      last.current = undefined;
    },
  };
}
export function Dashboard({
  report,
  open,
  drafts,
}: {
  report: ReturnType<typeof audit>;
  open: (id: string) => void;
  drafts: number;
}) {
  const [publicView, set] = useState(false);
  const course = useMemo(() => audit(academy, "academy", missions), []);
  const r = publicView ? course : report;
  const count = (s: string) => r.findings.filter((f) => f.status === s).length;
  return (
    <details className="qa">
      <summary>
        Didactic quality ·{" "}
        {report.findings.filter((f) => f.status !== "resolved").length} open
      </summary>
      <label>
        Audit scope{" "}
        <select
          value={publicView ? "public" : "studio"}
          onChange={(e) => set(e.target.value === "public")}
        >
          <option value="studio">Entire project</option>
          <option value="public">Academy · M01</option>
        </select>
      </label>
      <h3>
        {!r.ready
          ? "Blocked"
          : publicView || drafts
            ? "Review required"
            : "Technical checks passed"}
      </h3>
      <p>
        {r.policy} · {r.changed.length} affected · {count("new")} new ·{" "}
        {count("existing")} existing · {count("resolved")} resolved ·{" "}
        {
          r.findings.filter(
            (f) => f.rule === "stale" && f.status !== "resolved",
          ).length
        }{" "}
        stale reviews
      </p>
      <p>
        {publicView
          ? "Advanced objectives outside scope."
          : drafts + " drafts. Changes compared with the previous edit."}{" "}
        {r.semanticReview}.
      </p>
      <div className="scroll">
        <table>
          <caption>Stage and difficulty counts</caption>
          <thead>
            <tr>
              {[
                "Objective",
                "P1",
                "P2",
                "P3",
                "P4",
                "P5",
                "D1",
                "D2",
                "D3",
                "D4",
                "D5",
                "Checkpoints",
                "Types",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {r.coverage.map((x) => (
              <tr key={x.objective}>
                <th>
                  {x.module} · {x.objective || "Missing"}
                </th>
                {[...x.stages, ...x.difficulty, x.checkpoints].map((n, i) => (
                  <td key={i}>{n}</td>
                ))}
                <td>{x.types.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {r.findings.map((f) => (
        <div key={f.id}>
          <strong>
            {f.status} · {f.severity}
          </strong>{" "}
          <code>{f.id}</code>
          <p>
            {f.evidence} · {f.recommendation}
          </p>
          {!publicView && f.status !== "resolved" && f.scope === "exercise" && (
            <button onClick={() => open(f.entity)}>Edit {f.entity}</button>
          )}
        </div>
      ))}
    </details>
  );
}
