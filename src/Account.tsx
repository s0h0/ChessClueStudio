import { Support } from "./Support";
import { UserManager, WebStorageStateStore } from "oidc-client-ts";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { readPaths, savePaths, type Evidence } from "./learning/adventures";
import "./account.css";

const env = import.meta.env,
  root = env.VITE_COMMERCE_API;
const container = document.getElementById("account")!;
async function start() {
  if (!root || !env.VITE_OIDC_AUTHORITY || !env.VITE_OIDC_CLIENT) throw Error();
  const uri = new URL("./", location.href).href;
  const auth = new UserManager({
    authority: env.VITE_OIDC_AUTHORITY,
    client_id: env.VITE_OIDC_CLIENT,
    redirect_uri: uri,
    post_logout_redirect_uri: uri,
    response_type: "code",
    scope: "openid",
    userStore: new WebStorageStateStore({ store: sessionStorage }),
    automaticSilentRenew: false,
  });
  if (location.search.includes("code=")) {
    await auth.signinRedirectCallback();
    history.replaceState(null, "", uri);
  }
  const user = await auth.getUser();
  async function request(
    path: string,
    body?: unknown,
    method = body ? "POST" : "GET",
  ) {
    if (!user || user.expired) throw Error();
    const response = await fetch(root + "/api/v1/" + path, {
      method,
      headers: {
        Authorization: "Bearer " + user.access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 409) throw Error("conflict");
    if (!response.ok) throw Error();
    if (response.status !== 204) return response.json();
  }
  function Panel() {
    const [org, change] = useState(""),
      [busy, set] = useState(false),
      [message, status] = useState(""),
      [consent, agree] = useState(false);
    const [rows, show] = useState<
      { id: string; completed: number; total: number }[]
    >([]);
    const valid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(org);
    const run = async (action: () => Promise<unknown>) => {
      if (busy) return;
      set(true);
      status("Bitte warten …");
      try {
        await action();
        status("Erledigt.");
      } catch (e) {
        status(
          e instanceof Error && e.message === "conflict"
            ? "Zwei Geräte haben unterschiedliche Aufgabenverläufe. Der lokale Stand bleibt erhalten. Exportiere beide Verläufe vor einer Rücksetzung."
            : "Aktion fehlgeschlagen. Prüfe Verbindung, Anmeldung und Berechtigung.",
        );
      } finally {
        set(false);
      }
    };
    async function sync() {
      if (!consent) return;
      await request("consent", { consent: true });
      const local = readPaths();
      for (let i = 0; i < local.length; i += 200)
        await request("progress/sync", local.slice(i, i + 200));
      const data: Evidence[] = await request("progress");
      if (
        !local.every((a) => data.some((b) => a.attempt === b.attempt)) ||
        JSON.stringify(local) !== JSON.stringify(readPaths()) ||
        !savePaths(data)
      )
        throw Error();
    }
    async function download() {
      const data = await request("progress");
      const a = document.createElement("a");
      a.download = "chessclue-progress.json";
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    return (
      <>
        <a href="../#learn">← Lernen</a>
        <h1>Mein Lernkonto</h1>
        <p>
          Als Gast bleibt dein Fortschritt auf diesem Gerät. Nur für dein
          eigenes Profil anmelden. Auf gemeinsam genutzten Geräten getrennte
          Browserprofile verwenden.
        </p>
        {!user || user.expired ? (
          <button onClick={() => run(() => auth.signinRedirect())}>
            Anmelden
          </button>
        ) : (
          <fieldset disabled={busy}>
            <legend>Abenteuer 3–9</legend>
            <label>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => agree(e.target.checked)}
              />{" "}
              Ich möchte die Antworten und genutzten Hilfen dieses Browsers mit
              meinem Konto zusammenführen. Der kombinierte Verlauf bleibt nach
              der Abmeldung auf diesem Gerät.
            </label>
            <button
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([JSON.stringify(readPaths())], {
                    type: "application/json",
                  }),
                );
                a.download = "chessclue-local.json";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
              }}
            >
              Lokale Daten exportieren
            </button>
            <button disabled={!consent} onClick={() => run(sync)}>
              Jetzt synchronisieren
            </button>
            <button onClick={() => run(download)}>Verlauf exportieren</button>
            <button
              onClick={() => {
                if (
                  confirm(
                    "Alle synchronisierten Aufgaben auf dem Server löschen und Freigaben widerrufen?",
                  )
                )
                  run(() => request("consent", { consent: false }));
              }}
            >
              Synchronisierung widerrufen
            </button>
            <h2>Klassen und Vereine</h2>
            <label>
              Gruppen-ID{" "}
              <input
                value={org}
                onChange={(e) => {
                  change(e.target.value);
                  show([]);
                }}
              />
            </label>
            <button
              disabled={!valid}
              onClick={() =>
                run(() =>
                  request("classes/" + org + "/sharing", { sharing: true }),
                )
              }
            >
              Fortschritt zugewiesener Abenteuer freigeben
            </button>
            <button
              disabled={!valid}
              onClick={() =>
                run(() =>
                  request("classes/" + org + "/sharing", { sharing: false }),
                )
              }
            >
              Freigabe aufheben
            </button>
            <button
              disabled={!valid}
              onClick={() =>
                run(async () => {
                  show([]);
                  const r = await request("classes/" + org);
                  show(r.learners);
                })
              }
            >
              Als Lehrkraft anzeigen
            </button>
            {rows.length > 0 && (
              <>
                <h3>Klassenfortschritt</h3>
                <p>
                  {rows.reduce((n, r) => n + r.completed, 0)} /{" "}
                  {rows.reduce((n, r) => n + r.total, 0)}
                </p>
                {rows.map((r) => (
                  <p key={r.id}>
                    {r.id} ·{" "}
                    {r.total
                      ? Math.round((100 * r.completed) / r.total) + " %"
                      : "Keine Lernziele zugewiesen"}
                  </p>
                ))}
              </>
            )}
            <Support request={request} />
            <hr />
            <button onClick={() => run(() => auth.signoutRedirect())}>
              Abmelden
            </button>
            <button
              onClick={() => {
                if (
                  confirm(
                    "Lernprofil, Zuordnungen und Serverfortschritt löschen? Das externe Anmeldekonto bleibt bestehen.",
                  )
                )
                  run(async () => {
                    await request("profile", undefined, "DELETE");
                    await auth.removeUser();
                    location.replace(uri);
                  });
              }}
            >
              Lernprofil löschen
            </button>
          </fieldset>
        )}
        <p role="status">{message}</p>
      </>
    );
  }
  createRoot(container).render(<Panel />);
}
start().catch(() => {
  container.textContent = "Lernkonto derzeit nicht verfügbar. ";
  const a = document.createElement("a");
  a.href = "../#learn";
  a.textContent = "Als Gast lernen";
  container.append(a);
});
