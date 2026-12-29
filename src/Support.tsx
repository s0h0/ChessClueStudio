import { useEffect, useState } from "react";
export function Support({
  request,
}: {
  request: (path: string, data?: unknown) => Promise<any>;
}) {
  const [active, open] = useState(false),
    [clients, list] = useState<string[]>([]),
    [client, pick] = useState(""),
    [staff, agent] = useState(false);
  const [posts, set] = useState<
      { body: string; staff: boolean; sent_at: string }[]
    >([]),
    [text, write] = useState(""),
    [problem, fail] = useState(false),
    [id, change] = useState(""),
    [sending, send] = useState(false);
  useEffect(() => {
    if (!active) return;
    let valid = true;
    const refresh = async () => {
      try {
        const inbox = await request("support");
        if (!valid) return;
        list(inbox.clients);
        agent(inbox.staff);
        if (!inbox.staff) pick(inbox.clients[0]);
        if (client) {
          const data = await request("support/" + client);
          if (valid) set(data);
        }
      } catch {
        if (valid) fail(true);
      }
    };
    void refresh();
    const timer = setInterval(refresh, 6000);
    return () => {
      valid = false;
      clearInterval(timer);
    };
  }, [active, client, request]);
  return (
    <details onToggle={(e) => open(e.currentTarget.open)}>
      <summary>Kundenservice · Livechat für Erwachsene</summary>
      <p>
        Fragen zu Produkten und Bestellungen. Bitte keine Zahlungsdaten oder
        Angaben zu Kindern senden. Nachrichten sind 30 Tage sichtbar.
      </p>
      {problem && (
        <p role="alert">
          Chat nicht verfügbar.{" "}
          <a href="../#kaufen">Produktanfrage im Shop öffnen</a>
        </p>
      )}
      {staff && (
        <select
          disabled={sending}
          aria-label="Anfragen"
          value={client}
          onChange={(e) => {
            pick(e.target.value);
            set([]);
            write("");
            change("");
          }}
        >
          <option value="">Anfrage auswählen</option>
          {clients.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      )}
      {client && (
        <>
          <ol aria-live="polite">
            {posts.map((p) => (
              <li key={p.sent_at}>
                <b>{p.staff ? "Support" : "Kunde"}</b> {p.body}
              </li>
            ))}
          </ol>
          <textarea
            disabled={sending}
            aria-label="Nachricht an den Kundenservice"
            maxLength={1000}
            value={text}
            onChange={(e) => {
              write(e.target.value);
              change(crypto.randomUUID());
            }}
          />
          <button
            disabled={sending || !text.trim()}
            onClick={async () => {
              send(true);
              try {
                await request("support/" + client, { id, body: text });
                write("");
                fail(false);
                set(await request("support/" + client));
              } catch {
                fail(true);
              } finally {
                send(false);
              }
            }}
          >
            Senden
          </button>
        </>
      )}
    </details>
  );
}
