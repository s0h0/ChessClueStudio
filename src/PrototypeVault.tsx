import { useEffect, useEffectEvent, useRef, useState } from "react";
import { openVault } from "./vault";
import type { Project } from "./model";

// Public demo only. A different snapshot requires a separate release decision.
const publicDigest =
  "9f1df103a624b49ccb8c69d38655779a4971f75bf4ed6d588f18bfe6ad156fe0";
const bundledKey = "S+DlPfacI2Dy1Qs/aTWyzGSYLAXVV2KXCUFLh7PzkQ8=";
async function openDemo(text: string, publicKey: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    Uint8Array.from(atob(publicKey), (c) => c.charCodeAt(0)),
    "AES-GCM",
    false,
    ["decrypt"],
  );
  return openVault(text, key);
}

let cache: { digest: string; text: string } | undefined;
async function latest(signal: AbortSignal) {
  const init: RequestInit = {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal,
    priority: "low",
  };
  const manifest = await fetch("./prototype.json", init);
  if (
    manifest.status === 404 ||
    (import.meta.env.DEV &&
      manifest.headers.get("content-type")?.includes("text/html"))
  )
    return null;
  if (!manifest.ok) throw Error();
  const { digest, publicKey }: { digest: unknown; publicKey?: string } =
    await manifest.json();
  if (digest === null) return null;
  if (typeof digest !== "string" || !/^[a-f0-9]{64}$/.test(digest))
    throw Error();
  const demoKey = digest === publicDigest ? bundledKey : publicKey;
  if (
    demoKey !== undefined &&
    (typeof demoKey !== "string" ||
      atob(demoKey).length !== 32 ||
      btoa(atob(demoKey)) !== demoKey)
  )
    throw Error();
  if (digest === cache?.digest) return { ...cache, demoKey };
  const response = await fetch("./prototype/" + digest + ".vault", init);
  if (!response.ok) throw Error();
  const bytes = await response.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const actual = Array.from(new Uint8Array(hash), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
  if (actual !== digest) throw Error();
  const result = { text: new TextDecoder().decode(bytes), digest };
  if (!signal.aborted) cache = result;
  return { ...result, demoKey };
}

export function usePrototype({
  autoStart,
  loadedDigest,
  load,
  project,
  disabled,
}: {
  autoStart: boolean;
  loadedDigest: string;
  load: (p: Project, digest: string) => boolean;
  project: Project;
  disabled: boolean;
}) {
  const [snapshot, setSnapshot] =
    useState<Awaited<ReturnType<typeof latest>>>();
  const [failed, setFailed] = useState(false);
  const [retry, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    setSnapshot(undefined);
    const timer = window.setTimeout(() => {
      controller.abort();
      setFailed(true);
    }, 90000);
    latest(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSnapshot(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [retry]);
  const demo = snapshot?.demoKey;
  const automatic = autoStart && !disabled && !loadedDigest;
  const apply = useEffectEvent((next: Project, digest: string) => {
    if (automatic) load(next, digest);
  });
  useEffect(() => {
    if (!snapshot || !demo || !automatic) return;
    let cancelled = false;
    openDemo(snapshot.text, demo)
      .then((next) => {
        if (!cancelled) apply(next, snapshot.digest);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [automatic, snapshot, demo]);
  const loading = automatic && !failed && (snapshot === undefined || !!demo);
  const controls = failed ? (
    <div className="panel" role="status">
      Prototype unavailable. Showing the unchanged local workspace or samples.{" "}
      <button onClick={() => refresh(retry + 1)}>Retry prototype</button>
    </div>
  ) : loading ? (
    <p className="panel" role="status">
      Kartensammlung wird geladen …
    </p>
  ) : snapshot && snapshot.digest !== loadedDigest ? (
    <PrototypeControls
      snapshot={snapshot}
      project={project}
      disabled={disabled}
      load={load}
      onFailure={() => setFailed(true)}
    />
  ) : null;
  return { loading, controls, failed };
}

function PrototypeControls({
  snapshot,
  project,
  disabled,
  load,
  onFailure,
}: {
  snapshot: NonNullable<Awaited<ReturnType<typeof latest>>>;
  project: Project;
  disabled: boolean;
  load: (p: Project, digest: string) => boolean;
  onFailure: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, warn] = useState(false);

  const generation = useRef(0);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setPending(false);
    if (field.current) field.current.value = "";
    return () => {
      generation.current++;
    };
  }, [project, disabled]);
  const publicKey = snapshot.demoKey;
  if (publicKey)
    return (
      <div className="panel">
        <p>Public prototype · Your saved vault stays separate.</p>
        <button
          disabled={disabled || pending}
          onClick={async () => {
            const ticket = ++generation.current;
            setPending(true);
            try {
              const next = await openDemo(snapshot.text, publicKey);
              if (ticket === generation.current) load(next, snapshot.digest);
            } catch {
              if (ticket === generation.current) onFailure();
            } finally {
              if (ticket === generation.current) setPending(false);
            }
          }}
        >
          Open public prototype
        </button>
      </div>
    );
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        const input = field.current;
        if (!input || !input.value || pending || disabled) return;
        const ticket = ++generation.current;
        const pass = input.value;
        input.value = "";
        warn(false);
        setPending(true);
        try {
          const next = await openVault(snapshot.text, pass);
          if (ticket !== generation.current) return;
          load(next, snapshot.digest);
        } catch {
          if (ticket === generation.current) warn(true);
        } finally {
          if (ticket === generation.current) setPending(false);
        }
      }}
    >
      <h2>Latest prototype</h2>
      <p>
        Encrypted snapshot · {snapshot.digest.slice(0, 10)}. Unlock locally to
        replace the open project. Your saved vault stays separate.
      </p>
      <div className="actions">
        <label>
          Prototype passphrase{" "}
          <input
            ref={field}
            type="password"
            autoComplete="off"
            required
            disabled={disabled || pending}
          />
        </label>
        <button
          className="primary"
          type="submit"
          disabled={disabled || pending}
        >
          {pending ? "Unlocking…" : "Unlock prototype"}
        </button>
      </div>
      {error && (
        <p role="alert">Cannot unlock. Check your prototype passphrase.</p>
      )}
    </form>
  );
}
