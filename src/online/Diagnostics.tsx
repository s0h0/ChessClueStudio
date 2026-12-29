import { endpoint, allowReports, reportsEnabled } from "./report";
import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { clearTrace, discarded, snapshot, subscribe, trace } from "./trace";
import { roomVersion as version } from "./hub";
import { service } from "./transport";

function environment() {
  const browser = navigator.userAgent.match(
    /(Firefox|FxiOS|Edg|Chrome|CriOS|Version)\/(\d+)/,
  );
  return [
    "ChessClue · " + version,
    "Browser " +
      (browser?.[0] ?? "unknown") +
      " · " +
      (service ? "WebSocket" : "WebRTC") +
      " · secure=" +
      window.isSecureContext +
      " · RTC=" +
      ("RTCPeerConnection" in window) +
      " · WS=" +
      ("WebSocket" in window) +
      " · online=" +
      navigator.onLine +
      " · " +
      document.visibilityState,
  ].join("\n");
}
function guidance(lines: string[]) {
  const recent = lines.join("\n").split("session start").at(-1) ?? "";
  if (!lines.some((l) => l.includes("session start")))
    return "Erstellt einen Raum und tretet auf dem zweiten Gerät bei. Öffnet die Diagnose auf beiden Geräten.";
  if (!navigator.onLine) return "Dieses Gerät meldet, dass es offline ist.";
  if (!service && !("RTCPeerConnection" in window))
    return "WebRTC fehlt. Öffne den Link direkt in Safari, Chrome oder Firefox.";
  const last = recent.slice(Math.max(0, recent.lastIndexOf("attempt ")));
  const host = recent.startsWith(" host");
  const failed = last.includes("session failed");
  // Ignore cleanup events emitted while the failed session is being torn down.
  const relevant = last.split("session stopped")[0];
  for (const entry of relevant.split("\n").reverse()) {
    if (entry.includes("room rejected") || entry.includes("guest rejected"))
      return "Der Beitritt wurde abgelehnt. Prüft die Meldung auf dem Gastgerät.";
    if (entry.includes("peer-unavailable"))
      return host
        ? "Ein Gast ist nicht mehr erreichbar. Bitte ihn, erneut beizutreten."
        : "Die Spielleitung ist noch nicht erreichbar. Vergleicht den Code und lasst beide Seiten geöffnet.";
    if (
      entry.includes("connection=failed") ||
      entry.includes("ICE=failed") ||
      entry.includes("channel timeout") ||
      entry.includes("RTC timeout")
    )
      return "Der Datenkanal kam nicht zustande. Probiert dasselbe private WLAN und lasst beide Seiten geöffnet.";
    if (
      /connection lost|channel closed|signaling disconnected|WebSocket close/.test(
        entry,
      )
    )
      return failed
        ? "Verbindung fehlgeschlagen. Prüft den letzten Schritt im Protokoll."
        : "Verbindung unterbrochen. Prüft den Status auf beiden Geräten.";
    if (failed && /room accepted|guest accepted|host ready/.test(entry)) break;
    if (/room accepted|guest accepted/.test(entry))
      return "Raum hat den Beitritt bestätigt.";
    if (entry.includes("host ready"))
      return "Raum registriert. Fehlt beim Beitritt ein eingehender Kanal, prüft auch das Gastprotokoll.";
  }
  if (failed)
    return "Verbindung fehlgeschlagen. Prüft den letzten Schritt im Protokoll.";
  return "Lasst beide Tabs offen. Vergleicht den letzten Verbindungsschritt anhand der UTC-Zeit.";
}
export function Diagnostics({
  expanded,
  children,
}: {
  expanded: boolean;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDetailsElement>(null);
  const [open, toggle] = useState(expanded);
  useEffect(() => {
    const log = () =>
      trace(
        "browser " + document.visibilityState + " online=" + navigator.onLine,
      );
    document.addEventListener("visibilitychange", log);
    window.addEventListener("online", log);
    window.addEventListener("offline", log);
    log();
    return () => {
      document.removeEventListener("visibilitychange", log);
      window.removeEventListener("online", log);
      window.removeEventListener("offline", log);
    };
  }, []);
  return (
    <>
      {expanded && (
        <button
          onClick={() => {
            if (panel.current) {
              panel.current.open = true;
              toggle(true);
              panel.current.querySelector("summary")?.focus();
              panel.current.scrollIntoView({ block: "start" });
            }
          }}
        >
          Zum Protokoll
        </button>
      )}
      {children}
      <details
        ref={panel}
        className="online diagnostics"
        open={open}
        onToggle={(e) => toggle(e.currentTarget.open)}
      >
        <summary>Verbindungsdiagnose</summary>
        {open && <Log />}
      </details>
    </>
  );
}
function Log() {
  const lines = useSyncExternalStore(subscribe, snapshot);
  const [message, set] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const [follow, track] = useState(true);
  const text = [
    environment(),
    ...(discarded() ? ["Ältere Einträge verworfen: " + discarded()] : []),
    ...lines,
  ].join("\n");
  useEffect(() => {
    const el = ref.current;
    if (follow && el) el.scrollTop = el.scrollHeight;
  }, [text, follow]);
  return (
    <>
      <p role="status">{guidance(lines)}</p>
      <p className="fine">
        Nur in diesem Tab. Vor dem Neuladen speichern. Keine Spielnamen,
        Raumcodes, IP-Adressen oder Antworten.
      </p>
      {endpoint && (
        <div>
          <label>
            <input
              type="checkbox"
              aria-describedby="report-note"
              defaultChecked={reportsEnabled()}
              onChange={(e) => allowReports(e.currentTarget.checked)}
            />
            Verbindungsfehler automatisch melden
          </label>
          <p id="report-note" className="fine">
            Freiwillig, bis zum Neuladen. Frag zuerst einen Erwachsenen. An{" "}
            {new URL(endpoint).hostname} geht nur der Schritt (Erstellen,
            Beitreten oder Wiederverbinden). Der Dienst sieht dabei technisch
            deine IP-Adresse. Das Protokoll bleibt hier. Häkchen entfernen zum
            Ausschalten.
          </p>
        </div>
      )}
      <textarea
        ref={ref}
        readOnly
        aria-label="Verbindungsprotokoll"
        spellCheck={false}
        value={text}
      />
      <label>
        <input
          type="checkbox"
          checked={follow}
          onChange={(e) => track(e.target.checked)}
        />{" "}
        Zum neuesten Eintrag springen
      </label>
      <div className="controls">
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              set("Protokoll kopiert.");
            } catch {
              track(false);
              ref.current?.focus();
              ref.current?.select();
              set("Text markiert. Wähle Kopieren.");
            }
          }}
        >
          Protokoll kopieren
        </button>
        <button
          onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([text], { type: "text/plain;charset=utf-8" }),
            );
            a.download = "ChessClue-" + Date.now() + ".txt";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          }}
        >
          Speichern
        </button>
        <button
          onClick={() => {
            clearTrace();
            set("Protokoll geleert.");
          }}
        >
          Leeren
        </button>
      </div>
      <span role="status">{message}</span>
    </>
  );
}
