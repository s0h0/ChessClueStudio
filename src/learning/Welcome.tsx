import { resumeIndex } from "./resume";
import { adventures, nextPath, readPaths } from "./adventures";
import { useState } from "react";
import { local } from "./mastery";
import { byId, missions } from "./catalogue";
import { getSetting, storeSetting, learningStats } from "./profile";
export function Welcome() {
  const [name, set] = useState(() => getSetting("nickname"));
  const [history] = useState(() => {
    try {
      return local.read();
    } catch {
      return [];
    }
  });
  const stats = learningStats(history);
  const active = resumeIndex(history);
  const next = stats.done === missions.length ? nextPath(readPaths()) : -1;
  return (
    <div className="clueWelcome">
      <p>
        Hallo{name ? ", " + name : ""}! Ich bin Clue.{" "}
        {history.length
          ? "Willkommen zurück."
          : "Lass uns das Brett entdecken."}
      </p>
      <strong>
        {active !== undefined
          ? missions[active].title.de
          : next >= 0
            ? adventures[next].group[1]
            : stats.retry
              ? "Wiederholen · " +
                missions.find((m) => m.id === byId.get(stats.retry!)?.objective)
                  ?.title.de
              : missions[stats.next].title.de}
      </strong>
      <p>
        {stats.done === missions.length
          ? next < 0
            ? "9 / 9 Abenteuer"
            : 2 + next + " / 9 Abenteuer"
          : stats.done + " / " + missions.length + " Sterne"}{" "}
        · {stats.xp} XP
      </p>
      {stats.done === missions.length && next < 0 && (
        <p>
          Alle Abenteuer geschafft! <a href="#spielen">Card Battle online</a>
        </p>
      )}
      <a href="#learn/start">
        {next >= 0 || active !== undefined
          ? "Weiterlernen"
          : stats.retry
            ? "Fehler wiederholen"
            : stats.done === missions.length
              ? "Wissen festigen"
              : history.length
                ? "Weiterlernen"
                : "Erste Mission starten"}{" "}
        →
      </a>
      <details>
        <summary>Spitzname auf diesem Gerät</summary>
        <input
          aria-label="Spitzname"
          value={name}
          maxLength={24}
          onChange={(e) => {
            set(e.target.value);
            storeSetting("nickname", e.target.value);
          }}
        />
      </details>
    </div>
  );
}
