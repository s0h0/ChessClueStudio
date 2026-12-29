import { spawnSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const stages =
  "browser load create join ready start round reconnect ranking rematch".split(
    " ",
  );
export async function probe(run, pause = wait) {
  const failures = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const stage = run();
    if (stage === null) return { healthy: true, failures };
    failures.push(stages.includes(stage) ? stage : "setup");
    if (!attempt) await pause(15000);
  }
  return { healthy: false, failures };
}

function play() {
  const dir = mkdtempSync(join(tmpdir(), "room-test-"));
  const file = join(dir, "phase");
  try {
    const result = spawnSync(process.execPath, ["scripts/check-rooms.mjs"], {
      stdio: "ignore",
      timeout: 150000,
      killSignal: "SIGKILL",
      env: {
        ...process.env,
        MONITOR_PHASE: file,
        DIRECT: "1",
        RELOAD: "1",
        ROOM_URL: "https://s0h0.github.io/ChessClueStudio/spiel/",
      },
    });
    if (result.status === 0) return null;
    return readFileSync(file, "utf8");
  } catch {
    return "setup";
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { healthy, failures } = await probe(play);
  const report = [...failures, ...(healthy ? ["OK"] : [])].join(" / ");
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      "Raumtest · " + report + "\n",
    );
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, "report=" + report + "\n");
  if (!healthy) process.exitCode = 1;
}
