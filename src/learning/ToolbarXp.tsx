import { useEffect, useState } from "react";
import { local, progressKey } from "./mastery";
import { learningStats } from "./profile";
import { selectedCoachXp, coachDb } from "./coachXp";

export function ToolbarXp() {
  const [total, set] = useState(0);
  useEffect(() => {
    let sequence = 0;
    let mountedBonus: number | undefined;
    async function refresh() {
      const token = ++sequence;
      const bonus = mountedBonus ?? (await selectedCoachXp());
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
      if (e.origin !== location.origin) return;
      if (e.data === "chessclue:xp" && e.source === window)
        return void refresh();
      const frame = document.querySelector<HTMLIFrameElement>(".studio-coach");
      if (
        frame &&
        e.source === frame.contentWindow &&
        e.data?.type === "chessclue:coach-xp" &&
        Number.isSafeInteger(e.data.xp) &&
        e.data.xp >= 0
      ) {
        mountedBonus = e.data.xp;
        void refresh();
      }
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
      <span aria-hidden="true">◆</span> {total} XP
    </span>
  );
}
