import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
export const revision = (data) =>
  createHash("sha256")
    .update(
      JSON.stringify(
        Object.entries(data).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
      ),
    )
    .digest("hex");
export function approved(review, data) {
  return (
    review?.decision === "approved" &&
    typeof review.reviewer === "string" &&
    !!review.reviewer.trim() &&
    review.revision === revision(data)
  );
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const data = JSON.parse(readFileSync("docs/quality-baseline.json", "utf8"));
  const review = JSON.parse(process.env.TRAINER_REVIEW || "null");
  if (!approved(review, data))
    throw Error("Trainer approval missing or stale for " + revision(data));
}
