import { useEffect, useRef, useState } from "react";
import { openVault } from "./vault";
import type { Project } from "./model";

// Public demo only. A different snapshot requires a separate release decision.
const publicDigest =
  "9f1df103a624b49ccb8c69d38655779a4971f75bf4ed6d588f18bfe6ad156fe0";
async function openDemo(text: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    Uint8Array.from(atob("S+DlPfacI2Dy1Qs/aTWyzGSYLAXVV2KXCUFLh7PzkQ8="), (c) =>
      c.charCodeAt(0),
    ),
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
  };
  const manifest = await fetch("./prototype.json", init);
  if (
    manifest.status === 404 ||
    (import.meta.env.DEV &&
      manifest.headers.get("content-type")?.includes("text/html"))
  )
    return null;
  if (!manifest.ok) throw Error();
  const { digest } = await manifest.json();
  if (digest === null) return null;
  if (typeof digest !== "string" || !/^[a-f0-9]{64}$/.test(digest))
    throw Error();
  if (digest === cache?.digest) return cache;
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
  return result;
}

export function PrototypeVault({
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
  const [pending, setPending] = useState(false);
  const [error, warn] = useState(false);

  const generation = useRef(0);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    latest(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSnapshot(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [retry]);
  useEffect(() => {
    setPending(false);
    if (field.current) field.current.value = "";
    return () => {
      generation.current++;
    };
  }, [project, disabled]);
  const demo = snapshot?.digest === publicDigest;
  const automatic = demo && autoStart && !disabled && !loadedDigest;
  useEffect(() => {
    if (!automatic || !snapshot) return;
    let cancelled = false;
    openDemo(snapshot.text)
      .then((next) => {
        if (!cancelled) load(next, snapshot.digest);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [automatic, snapshot, retry]);
  if (failed)
    return (
      <div className="panel" role="status">
        Prototype unavailable. Your local workspace is unchanged.{" "}
        <button onClick={() => refresh(retry + 1)}>Retry prototype</button>
      </div>
    );
  if (!snapshot || snapshot.digest === loadedDigest) return null;
  if (automatic)
    return (
      <p className="panel" role="status">
        Opening public prototype…
      </p>
    );
  if (demo)
    return (
      <div className="panel">
        <p>Public prototype · Your saved vault stays separate.</p>
        <button
          disabled={disabled || pending}
          onClick={async () => {
            const ticket = ++generation.current;
            setPending(true);
            try {
              const next = await openDemo(snapshot.text);
              if (ticket === generation.current) load(next, snapshot.digest);
            } catch {
              if (ticket === generation.current) setFailed(true);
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
