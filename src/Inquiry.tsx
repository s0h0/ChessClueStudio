import { useRef, useState } from "react";
export function Inquiry({
  id,
  name,
  online,
}: {
  online: boolean;
  id: number;
  name: string;
}) {
  const [state, set] = useState(""),
    pending = useRef(false),
    last = useRef({ body: "", key: "" });
  const base = online && import.meta.env.VITE_COMMERCE_API;
  return (
    <details>
      <summary aria-label={"Produkt anfragen · " + name}>
        Produkt anfragen
      </summary>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending.current || !base) return;
          const fields = new FormData(event.currentTarget);
          const message = String(fields.get("message")).trim();
          if (!message) {
            set("Bitte eine Nachricht eingeben.");
            return;
          }
          const body = JSON.stringify({
            product: id,
            email: fields.get("email"),
            message,
          });
          if (last.current.body !== body)
            last.current = { body, key: crypto.randomUUID() };
          pending.current = true;
          set("Anfrage wird gesendet …");
          try {
            const res = await fetch(base + "/api/v1/inquiries", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Idempotency-Key": last.current.key,
              },
              body,
              signal: AbortSignal.timeout(12000),
            });
            if (!res.ok || !(await res.json()).accepted) throw Error();
            set("Anfrage bestätigt.");
          } catch {
            set("Versand fehlgeschlagen. Bitte erneut versuchen.");
          } finally {
            pending.current = false;
          }
        }}
      >
        <p>{name}</p>
        <fieldset disabled={pending.current || state === "Anfrage bestätigt."}>
          <label>
            E-Mail
            <input type="email" name="email" required maxLength={254} />
          </label>
          <label>
            Nachricht
            <textarea name="message" required maxLength={2000} />
          </label>
        </fieldset>
        <p role="status">
          {base ? state : "Anfragen sind derzeit nicht verfügbar."}
        </p>
        <button
          disabled={!base || pending.current || state === "Anfrage bestätigt."}
        >
          Anfrage senden
        </button>
      </form>
    </details>
  );
}
