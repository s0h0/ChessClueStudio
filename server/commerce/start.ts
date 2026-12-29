import { claimMail } from "./mail.ts";
import pg from "pg";
import Stripe from "stripe";
import { readFile } from "node:fs/promises";
import { commerce, transition, type Transaction } from "./api.ts";
const env = process.env;
function need(name: string) {
  const v = env[name];
  if (!v) throw Error("Missing " + name);
  return v;
}
const db = new pg.Pool({ connectionString: need("DATABASE_URL") });
const tx: Transaction = async (fn) => {
  const c = await db.connect();
  try {
    await c.query("BEGIN");
    const r = await fn((sql, params) => c.query(sql, params));
    await c.query("COMMIT");
    return r;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
};
const stripe = env.STRIPE_KEY?.startsWith("sk_test_")
  ? new Stripe(env.STRIPE_KEY)
  : undefined;
const [, , command, id] = process.argv;
if (command === "migrate") {
  await tx(async (q) => {
    for (const file of ["001.sql", "002.sql"])
      await q(await readFile(new URL(file, import.meta.url), "utf8"));
  });
  await db.end();
} else if (command === "ship" || command === "refund") {
  if (!stripe || !id) throw Error("Provide test key and order ID");
  if (command === "ship") {
    if (!(await tx((q) => transition(q, id, "ship:" + id, "shipped"))))
      throw Error("Order not paid");
  } else {
    const order = (
      await db.query(
        "select payment from orders where id=$1 and status in ('paid','shipped')",
        [id],
      )
    ).rows[0];
    if (!order) throw Error("Order unavailable");
    await stripe.refunds.create(
      { payment_intent: order.payment },
      { idempotencyKey: "refund:" + id },
    );
  }
  await db.end();
} else {
  const site = need("PUBLIC_SITE"),
    support = need("SUPPORT_EMAIL"),
    sender = need("MAIL_FROM"),
    token = need("MAIL_TOKEN");
  const app = commerce({
    tx,
    site,
    inquiries: !!env.TEST_MAIL_SINK && env.ENABLE_INQUIRY_MAIL === "true",
    chat: env.SUPPORT_OPEN === "true",
    support,
    stripe,
    secret: env.STRIPE_WEBHOOK_SECRET,
    identity: env.AUTH_USERINFO
      ? async (bearer) => {
          const url = new URL(need("AUTH_USERINFO"));
          if (url.protocol !== "https:") throw Error("HTTPS required");
          const r = await fetch(url, {
            headers: { Authorization: "Bearer " + bearer },
            redirect: "error",
            signal: AbortSignal.timeout(6000),
          });
          return r.ok ? (await r.json()).sub : undefined;
        }
      : undefined,
  });
  const cleanup = () =>
    db
      .query("delete from support_posts where sent_at<now()-interval '30 days'")
      .catch(() => console.error("Chat cleanup failed"));
  await cleanup();
  setInterval(cleanup, 3600000);
  app.listen(Number(env.PORT ?? 8788), "127.0.0.1");
  async function deliver() {
    const msg = await claimMail(
      (sql, params) => db.query(sql, params),
      env.ENABLE_INQUIRY_MAIL === "true",
      need("TEST_MAIL_SINK"),
    );
    if (!msg) return;
    const recipient = msg.recipient;
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": token, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: { email: sender },
        to: [{ email: recipient }],
        replyTo: msg.reply_to ? { email: msg.reply_to } : undefined,
        subject: msg.subject,
        textContent: msg.body,
        headers: { idempotencyKey: msg.id },
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw Error("Mail provider unavailable");
    await db.query("update outbox set sent_at=now() where id=$1", [msg.id]);
  }
  if (env.TEST_MAIL_SINK)
    setInterval(
      () => deliver().catch(() => console.error("Outbox delivery failed")),
      5000,
    );
}
