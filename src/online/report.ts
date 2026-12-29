export function reportOrigin(value?: string) {
  try {
    if (
      value &&
      /^https:\/\/[a-z0-9.-]+$/.test(value) &&
      new URL(value).origin === value
    )
      return value;
  } catch {
    /* Invalid configuration disables reporting. */
  }
  return "";
}
export const endpoint = reportOrigin(import.meta.env.VITE_ROOM_REPORT_URL);
let enabled = false;
let next = 0;
export const reportsEnabled = () => enabled;
export function allowReports(value: boolean) {
  enabled = value;
}

export async function reportFailure(stage: "create" | "join" | "reconnect") {
  if (!enabled || !endpoint || Date.now() < next) return;
  next = Date.now() + 300000;
  try {
    await fetch(endpoint + "/" + stage, {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Diagnostic delivery must never delay play or trigger retries.
  }
}
