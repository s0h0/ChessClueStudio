import { useEffect, useState } from "react";
export const root = import.meta.env.VITE_COMMERCE_API;
const storage = "chessclue.testOrder";
export function Checkout() {
  const [pending, set] = useState(false),
    [message, notify] = useState("");
  async function status() {
    try {
      const raw = sessionStorage.getItem(storage);
      if (!raw) return;
      const { id, token } = JSON.parse(raw);
      const r = await fetch(root + "/api/v1/orders/" + id, {
        headers: { Authorization: "Bearer " + token },
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw Error();
      const state = (await r.json()).status;
      notify(
        "Testbestellung · " +
          (
            {
              pending: "Zahlung offen",
              paid: "Bezahlt",
              expired: "Abgelaufen",
              failed: "Zahlung fehlgeschlagen",
              shipped: "Versandt",
              refunded: "Erstattet",
            } as Record<string, string>
          )[state],
      );
      if (["expired", "failed", "refunded"].includes(state))
        sessionStorage.removeItem(storage);
    } catch {
      notify("Bestellstatus nicht verfügbar.");
    }
  }
  useEffect(() => {
    void status();
  }, []);
  async function start() {
    set(true);
    try {
      const order = JSON.parse(sessionStorage.getItem(storage) ?? "null") ?? {
        id: crypto.randomUUID(),
        token: crypto.randomUUID(),
      };
      sessionStorage.setItem(storage, JSON.stringify(order));
      const r = await fetch(root + "/api/v1/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": order.id,
          Authorization: "Bearer " + order.token,
        },
        body: JSON.stringify({ product: 1, country: "DE" }),
        signal: AbortSignal.timeout(12000),
      });
      if (!r.ok) throw Error();
      const url = new URL((await r.json()).url);
      if (url.origin !== "https://checkout.stripe.com") throw Error();
      location.assign(url);
    } catch {
      notify("Testkauf nicht verfügbar.");
      set(false);
    }
  }
  return (
    <details open={!!message}>
      <summary>Testbestellung</summary>
      <p>
        1 × Basics · 29,00 € · Deutschland · simulierter Versand. Nur Testdaten
        verwenden.
      </p>
      <button disabled={pending} onClick={start}>
        Zum Stripe-Test
      </button>
      <button onClick={status}>Status prüfen</button>
      <p role="status">{message}</p>
    </details>
  );
}
