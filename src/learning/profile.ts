import { byId, missions, policy } from "./catalogue";
import { material, states, type Attempt } from "./mastery";
export function getSetting(key: string) {
  try {
    return localStorage.getItem("clue." + key) ?? "";
  } catch {
    return "";
  }
}
export function storeSetting(key: string, value: string) {
  try {
    localStorage.setItem("clue." + key, value);
  } catch {
    /* optional preferences in private browsing */
  }
}
export function today(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function learningStats(history: Attempt[], status = states(history)) {
  const hashes = new Map<string, string>();
  const current = history.filter((a) => {
    const c = byId.get(a.id);
    if (c && !hashes.has(c.id)) hashes.set(c.id, material(c));
    return (
      c &&
      a.version === policy.version &&
      a.objective === c.objective &&
      a.revision === c.learning!.revision &&
      a.variant === c.learning!.variation &&
      a.material === hashes.get(c.id) &&
      a.kind !== "example" &&
      a.kind !== "hint"
    );
  });
  const independent = new Set<string>(),
    assisted = new Set<string>(),
    errors = new Set<string>();
  for (const a of current) {
    if (a.correct && !a.hinted) {
      independent.add(a.id);
      assisted.delete(a.id);
      errors.delete(a.id);
    } else {
      if (a.correct && !independent.has(a.id)) assisted.add(a.id);
      errors.add(a.id);
    }
  }
  const last = history.at(-1)?.objective;
  const open = missions.findIndex(
    (m, i) => m.id === last && status[i].unlocked && !status[i].complete,
  );
  const next = status.findIndex((s) => s.unlocked && !s.complete);
  const retry = [...errors].find((id) =>
    missions.some((m, i) => m.items.includes(id) && status[i].unlocked),
  );
  return {
    xp: independent.size * 5,
    independent: independent.size,
    assisted: assisted.size,
    retry,
    next: open >= 0 ? open : next >= 0 ? next : missions.length - 1,
    done: status.filter((s) => s.complete && s.unlocked).length,
  };
}
let start = false;
export function requestLesson() {
  start = true;
}
export function consumeLesson() {
  const requested = start;
  start = false;
  return requested;
}
let audio: AudioContext | undefined;
export function cue(ok: boolean) {
  if (getSetting("sound") !== "on" || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    const tone = audio.createOscillator(),
      gain = audio.createGain();
    const now = audio.currentTime;
    tone.frequency.value = ok ? 660 : 280;
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    tone.connect(gain);
    gain.connect(audio.destination);
    tone.start();
    tone.stop(now + 0.14);
  } catch {
    /* visual feedback is always available */
  }
}
