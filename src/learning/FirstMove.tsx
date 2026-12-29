import { useEffect, useState } from "react";
import { getSetting } from "./profile";

export function FirstMove() {
  const [motion] = useState(() =>
    matchMedia("(prefers-reduced-motion: reduce)"),
  );
  const [reduced, setReduced] = useState(motion.matches);
  const [paused, pause] = useState(() => getSetting("quiet") === "on");
  useEffect(() => {
    const update = () => setReduced(motion.matches);
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, [motion]);
  const playing = !reduced && !paused;
  return (
    <figure className="first-move">
      <img
        src={playing ? "./first-move.gif" : "./first-move.png"}
        alt="Weiß zieht den Bauern von e2 nach e4."
        width="480"
        height="540"
      />
      {!reduced && (
        <button onClick={() => pause(!paused)}>
          {playing ? "Animation anhalten" : "Animation starten"}
        </button>
      )}
    </figure>
  );
}
