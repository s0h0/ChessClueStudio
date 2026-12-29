import { useEffect, useState } from "react";
import { local, progressKey } from "./mastery";
import { learningStats } from "./profile";
import { selectedCoachXp, coachDb } from "./coachXp";

export function ToolbarXp() {
  const [total, set] = useState(0);
  useEffect(() => {
    let sequence = 0;
    async function refresh() {
      const token = ++sequence;
      const bonus = await selectedCoachXp();
      if (token !== sequence) return;
      try {
        set(learningStats(local.read()).xp + bonus);
      } catch {
        set(bonus);
      }
    }
    function changed(e: StorageEvent) {
      if (!e.key || e.key === progressKey || e.key === coachDb + ".current")
        void refresh();
    }
    function signal(e: MessageEvent) {
      if (e.origin === location.origin && e.data === "chessclue:xp")
        void refresh();
    }
    void refresh();
    window.addEventListener("message", signal);
    window.addEventListener("storage", changed);
    window.addEventListener("focus", refresh);
    return () => {
      sequence++;
      window.removeEventListener("message", signal);
      window.removeEventListener("storage", changed);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return (
    <span
      className="toolbar-xp"
      title="Lernpfad und gewähltes Coach-Profil"
      aria-live="polite"
    >
      <span aria-hidden="true">★</span> {total} XP
    </span>
  );
}
