import { useEffect, useEffectEvent, useState } from "react";
import { parse, type Project } from "./model";

export function useMaster({
  autoStart,
  loaded,
  load,
  disabled,
}: {
  autoStart: boolean;
  loaded: boolean;
  load: (project: Project) => boolean;
  disabled: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [text, setText] = useState("");
  const automatic = autoStart && !disabled && !loaded;
  const open = useEffectEvent(() => {
    if (!automatic) return;
    apply();
  });
  function apply() {
    try {
      const project = parse(JSON.parse(text));
      if (!project.cards.length) throw Error("Empty collection");
      load(project);
    } catch {
      setFailed(true);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      controller.abort();
      setFailed(true);
    }, 90000);
    fetch("./ChessClueMaster.json", {
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw Error();
        const data = await response.text();
        if (!data.trim()) throw Error();
        if (!controller.signal.aborted) setText(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [attempt]);
  useEffect(() => {
    if (text && automatic && !failed) open();
  }, [text, automatic, failed]);
  const loading = automatic && !failed;
  const controls = failed ? (
    <div className="panel" role="status">
      ChessClueMaster.json konnte nicht geladen werden. Der Arbeitsbereich
      bleibt unverändert.{" "}
      <button
        onClick={() => {
          setText("");
          setFailed(false);
          retry((n) => n + 1);
        }}
      >
        Erneut versuchen
      </button>
    </div>
  ) : loading ? (
    <p className="panel" role="status">
      Kartensammlung wird geladen …
    </p>
  ) : text && !loaded ? (
    <button disabled={disabled} onClick={apply}>
      ChessClueMaster.json öffnen
    </button>
  ) : null;
  return { loading, controls, failed };
}
