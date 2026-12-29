import { missions } from "./catalogue";
import { plan, states, type Attempt } from "./mastery";
import { getSetting, storeSetting } from "./profile";
const key = "mission.resume.v1";
export function rememberStep(index: number, step: ReturnType<typeof plan>) {
  storeSetting(
    key,
    JSON.stringify({
      mission: missions[index].id,
      id: step.c.id,
      kind: step.kind,
      run: step.run,
    }),
  );
}
export function resumeIndex(history: Attempt[]) {
  try {
    const saved = JSON.parse(getSetting(key));
    const index = missions.findIndex((m) => m.id === saved.mission);
    const status = states(history)[index];
    if (!status?.unlocked || status.complete) return;
    const step = plan(missions[index], history);
    if (
      saved.id === step.c.id &&
      saved.kind === step.kind &&
      saved.run === step.run
    )
      return index;
  } catch {
    return;
  }
}
export function forgetStep() {
  storeSetting(key, "");
}
