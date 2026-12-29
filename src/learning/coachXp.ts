export const coachDb = "chessclue.coach.v2";
export const challengeXp = 5;

type Result = {
  kind?: string;
  position?: string;
  success: boolean;
  assisted: boolean;
  help?: number;
  aid?: unknown[];
};

// Position clocks, repeat sessions and queue IDs do not create new challenges.
export function coachXp(attempts: Result[]) {
  const solved = new Set<string>();
  for (const a of attempts) {
    if (
      a?.success === true &&
      a.assisted === false &&
      a.help === 0 &&
      !a.aid?.length &&
      a.kind &&
      typeof a.position === "string" &&
      a.position
    ) {
      solved.add(a.kind + "/" + a.position.split(" ").slice(0, 4).join(" "));
    }
  }
  return solved.size * challengeXp;
}

// Only the selected profile contributes to the display. Never write Academy evidence.
export async function selectedCoachXp() {
  try {
    const key = coachDb + ".current";
    const id = localStorage.getItem(key);
    if (!id) return 0;
    const attempts = await new Promise<Result[]>((resolve, reject) => {
      const open = indexedDB.open(coachDb, 1);
      open.onupgradeneeded = () => open.transaction?.abort();
      open.onerror = open.onblocked = () => reject();
      open.onsuccess = () => {
        const db = open.result;
        try {
          const req = db
            .transaction("learners")
            .objectStore("learners")
            .get(id);
          req.onsuccess = () => resolve(req.result?.attempts ?? []);
          req.onerror = () => reject();
        } catch {
          reject();
        } finally {
          db.close();
        }
      };
    });
    return localStorage.getItem(key) === id ? coachXp(attempts) : 0;
  } catch {
    return 0;
  }
}
