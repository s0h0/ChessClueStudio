import { createHash } from "node:crypto";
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
export function reportedApproval(value, data) {
  try {
    return approved(JSON.parse(value || "null"), data);
  } catch {
    return false;
  }
}
