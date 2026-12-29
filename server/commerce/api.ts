import { createHash } from "node:crypto";
import { supportChat } from "./support.ts";
import express from "express";
import { z } from "zod";
import type Stripe from "stripe";
import products from "../../src/shop.json" with { type: "json" };
import { advance, adventures } from "../../src/learning/adventures.ts";
export type SQL = (sql: string, params?: unknown[]) => Promise<{ rows: any[] }>;
export type Transaction = <T>(fn: (q: SQL) => Promise<T>) => Promise<T>;
type Options = {
  tx: Transaction;
  site: string;
  support: string;
  inquiries: boolean;
  chat?: boolean;
  stripe?: Stripe;
  secret?: string;
  identity?: (token: string) => Promise<string | undefined>;
};
const key = z.uuid();
const guest = (value?: string) =>
  createHash("sha256")
    .update(key.parse(value?.replace(/^Bearer /, "")))
    .digest("hex");
const inquiry = z.strictObject({
  product: z
    .int()
    .refine((id) => products.some((product) => product.id === id)),
  email: z.email().max(254),
  message: z.string().trim().min(1).max(2000),
});
const evidence = z.strictObject({
  attempt: key,
  sequence: z.int().nonnegative(),
  id: z.string().max(100),
  answer: z.string().max(192),
  help: z.boolean(),
  revision: z.string().max(100),
});
async function mail(
  q: SQL,
  id: string,
  to: string,
  subject: string,
  body: string,
  reply?: string,
) {
  await q(
    "insert into outbox(id,recipient,subject,body,reply_to) values($1,$2,$3,$4,$5) on conflict do nothing",
    [id, to, subject, body, reply ?? null],
  );
}
export async function transition(
  q: SQL,
  id: string,
  event: string,
  kind: "paid" | "shipped" | "refunded" | "expired" | "failed",
  payment?: string,
  email?: string,
  address?: unknown,
) {
  const order = (await q("select * from orders where id=$1 for update", [id]))
    .rows[0];
  if (!order) throw Error("Unknown order");
  if (kind === "shipped" && order.status !== "paid") return false;
  if (kind === "refunded" && order.payment !== payment)
    throw Error("Payment not yet recorded");
  if (
    !["pending", "failed", "expired"].includes(order.status) &&
    kind !== "refunded" &&
    kind !== "shipped"
  )
    return false;
  if (order.status === kind) return false;
  if (
    !(
      await q(
        "insert into events(id,order_id,kind) values($1,$2,$3) on conflict do nothing returning id",
        [event, id, kind],
      )
    ).rows.length
  )
    return false;
  await q(
    "update orders set status=$2,payment=coalesce($3,payment),email=coalesce($4,email),shipping=coalesce($5,shipping) where id=$1",
    [
      id,
      kind,
      payment ?? null,
      email ?? null,
      address ? JSON.stringify(address) : null,
    ],
  );
  const title = {
    paid: "Zahlung bestätigt",
    shipped: "Bestellung versandt",
    refunded: "Zahlung erstattet",
    failed: "",
    expired: "",
  }[kind];
  if (title)
    await mail(
      q,
      id + kind,
      email ?? order.email,
      title,
      "ChessClue Basics · Testbestellung " + id + " · 29,00 €",
    );
  return true;
}
export function commerce({
  tx,
  site,
  support,
  inquiries,
  chat = false,
  stripe,
  secret,
  identity,
}: Options) {
  const app = express(),
    origin = new URL(site).origin;
  app.set("trust proxy", "loopback");
  app.disable("x-powered-by");
  const hits = new Map<string, number>();
  const reset = setInterval(() => hits.clear(), 60000);
  reset.unref();
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.headers.origin && req.headers.origin !== origin)
      return res.sendStatus(403);
    res.set({
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers":
        "Authorization,Content-Type,Idempotency-Key",
      "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    });
    if (req.method === "OPTIONS") return res.sendStatus(204);
    if (req.path !== "/api/v1/webhooks/stripe") {
      const ip = req.ip ?? "local";
      const count = (hits.get(ip) ?? 0) + 1;
      hits.set(ip, count);
      if (count > 60) return res.sendStatus(429);
    }
    next();
  });
  const api = express.Router();
  app.use("/api/v1", api);
  api.post(
    "/webhooks/stripe",
    express.raw({ type: "application/json" }),
    async (req, res) => {
      if (!stripe || !secret) return res.sendStatus(503);
      let e: Stripe.Event;
      try {
        e = stripe.webhooks.constructEvent(
          req.body,
          req.get("stripe-signature") ?? "",
          secret,
        );
      } catch {
        return res.sendStatus(400);
      }
      if (e.livemode) return res.sendStatus(400);
      if (e.type === "charge.refunded") {
        const charge = e.data.object;
        if (charge.refunded && typeof charge.payment_intent === "string") {
          const payment = charge.payment_intent;
          await tx(async (q) => {
            const order = (
              await q("select id from orders where payment=$1", [payment])
            ).rows[0];
            if (!order) throw Error("Payment pending");
            await transition(q, order.id, e.id, "refunded", payment);
          });
        }
      } else if (
        e.type === "checkout.session.completed" ||
        e.type === "checkout.session.async_payment_succeeded" ||
        e.type === "checkout.session.expired" ||
        e.type === "checkout.session.async_payment_failed"
      ) {
        const s = e.data.object;
        const id = key.parse(s.client_reference_id);
        await tx(async (q) => {
          const row = (
            await q("select * from orders where id=$1 and session=$2", [
              id,
              s.id,
            ])
          ).rows[0];
          if (!row || s.amount_total !== row.cents || s.currency !== "eur")
            throw Error("Session mismatch");
          if (s.payment_status === "paid") {
            const shipping = s.collected_information?.shipping_details;
            if (
              shipping?.address.country !== "DE" ||
              !s.customer_details?.email ||
              typeof s.payment_intent !== "string"
            )
              throw Error("Incomplete order");
            await transition(
              q,
              id,
              e.id,
              "paid",
              s.payment_intent,
              s.customer_details.email,
              shipping,
            );
          } else if (
            s.status === "expired" ||
            e.type === "checkout.session.async_payment_failed"
          )
            await transition(
              q,
              id,
              e.id,
              s.status === "expired" ? "expired" : "failed",
            );
        });
      }
      res.sendStatus(200);
    },
  );
  api.use(express.json({ limit: "128kb" }));
  api.get("/products", (_, res) =>
    res.json({
      version: 1,
      products,
      inquiries,
      checkout: !!stripe && !!secret,
    }),
  );
  api.post("/inquiries", async (req, res) => {
    if (!inquiries) return res.sendStatus(503);
    const id = key.parse(req.get("Idempotency-Key")),
      v = inquiry.parse(req.body);
    const ok = await tx(async (q) => {
      const added = await q(
        "insert into inquiries(id,product,email,message) values($1,$2,$3,$4) on conflict do nothing returning id",
        [id, v.product, v.email, v.message],
      );
      if (added.rows.length)
        await mail(
          q,
          id,
          support,
          products.find((product) => product.id === v.product)!.name,
          v.message,
          v.email,
        );
      else
        return !!(
          await q(
            "select id from inquiries where id=$1 and product=$2 and email=$3 and message=$4",
            [id, v.product, v.email, v.message],
          )
        ).rows.length;
      return true;
    });
    res.status(ok ? 202 : 409).json({ accepted: ok });
  });
  api.post("/checkout", async (req, res) => {
    if (!stripe || !secret) return res.sendStatus(503);
    z.strictObject({ product: z.literal(1), country: z.literal("DE") }).parse(
      req.body,
    );
    const id = key.parse(req.get("Idempotency-Key")),
      product = products[0];
    const access = guest(req.get("Authorization"));
    const created = await tx((q) =>
      q(
        "insert into orders(id,product,cents,access_hash) values($1,1,$2,$3) on conflict(id) do update set id=excluded.id where orders.access_hash=excluded.access_hash and orders.status='pending' returning id",
        [id, product.price, access],
      ),
    );
    if (!created.rows.length) return res.sendStatus(409);
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        client_reference_id: id,
        shipping_address_collection: { allowed_countries: ["DE"] },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "eur",
              unit_amount: product.price,
              product_data: { name: product.name },
            },
          },
        ],
        success_url: site + "#kaufen",
        cancel_url: site + "#kaufen",
      },
      { idempotencyKey: id },
    );
    if (session.livemode || !session.url) throw Error("Test checkout only");
    const updated = await tx((q) =>
      q(
        "update orders set session=$2 where id=$1 and (session is null or session=$2) and status='pending' returning id",
        [id, session.id],
      ),
    );
    if (!updated.rows.length) return res.sendStatus(409);
    res.json({ url: session.url });
  });
  api.get("/orders/:id", async (req, res) => {
    const id = key.parse(req.params.id);
    const access = guest(req.get("Authorization"));
    const order = await tx((q) =>
      q(
        "select product,cents,status from orders where id=$1 and access_hash=$2",
        [id, access],
      ),
    );
    res.status(order.rows.length ? 200 : 404).json(order.rows[0] ?? {});
  });
  api.use(async (req, res, next) => {
    const token = req.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
    const id = identity && token ? await identity(token) : undefined;
    if (!id || !key.safeParse(id).success) return res.sendStatus(401);
    res.locals.member = id;
    next();
  });
  api.use("/support", supportChat(tx, chat));
  api.post("/consent", async (req, res) => {
    const { consent } = z
      .strictObject({ consent: z.boolean() })
      .parse(req.body);
    await tx(async (q) => {
      await q(
        "insert into profiles(id,consent) values($1,$2) on conflict(id) do update set consent=excluded.consent",
        [res.locals.member, consent],
      );
      if (!consent) {
        await q("delete from evidence where member=$1", [res.locals.member]);
        await q("update memberships set sharing=false where member=$1", [
          res.locals.member,
        ]);
      }
    });
    res.sendStatus(204);
  });
  api.get("/progress", async (_, res) => {
    const result = await tx((q) =>
      q(
        "select payload from evidence where member=$1 order by (payload->>'sequence')::bigint,attempt",
        [res.locals.member],
      ),
    );
    res.json(result.rows.map((r) => r.payload));
  });
  api.post("/progress/sync", async (req, res) => {
    const items = z.array(evidence).max(200).parse(req.body);
    const id = res.locals.member;
    const ok = await tx(async (q) => {
      if (
        !(
          await q(
            "select id from profiles where id=$1 and consent for update",
            [id],
          )
        ).rows.length
      )
        return 403;
      // The profile lock serializes uploads. Refuse divergent offline branches
      // before appending anything, including conflicts inside one batch.
      const current = (
        await q("select payload from evidence where member=$1", [id])
      ).rows.map((r) => evidence.parse(r.payload));
      const byStep = new Map(current.map((a) => [a.sequence, a]));
      const ids = new Map(current.map((a) => [a.attempt, a.sequence]));
      for (const item of items) {
        const prior = byStep.get(item.sequence);
        if (
          (prior && JSON.stringify(prior) !== JSON.stringify(item)) ||
          (ids.has(item.attempt) && ids.get(item.attempt) !== item.sequence)
        )
          return 409;
        byStep.set(item.sequence, item);
        ids.set(item.attempt, item.sequence);
      }
      for (const item of items)
        await q(
          "insert into evidence(member,attempt,payload) values($1,$2,$3) on conflict do nothing",
          [id, item.attempt, JSON.stringify(item)],
        );
      return 204;
    });
    res.sendStatus(ok);
  });
  api.post("/classes/:id/sharing", async (req, res) => {
    const { sharing } = z
      .strictObject({ sharing: z.boolean() })
      .parse(req.body);
    const result = await tx((q) =>
      q(
        "update memberships set sharing=$3 where org=$1 and member=$2 and role='learner' and exists(select 1 from profiles where id=$2 and consent) returning member",
        [key.parse(req.params.id), res.locals.member, sharing],
      ),
    );
    res.sendStatus(result.rows.length ? 204 : 403);
  });
  api.get("/classes/:id", async (req, res) => {
    const org = key.parse(req.params.id);
    const rows = await tx((q) =>
      q(
        `select m.member,array(select adventure from assignments where org=$1) as assigned,jsonb_agg(e.payload order by (e.payload->>'sequence')::bigint,e.attempt) filter(where e.payload is not null) as log
 from memberships m join profiles p on p.id=m.member and p.consent left join evidence e on e.member=m.member
 where m.org=$1 and m.sharing and m.role='learner' and exists(select 1 from memberships where org=$1 and member=$2 and role in ('teacher','trainer')) group by m.member`,
        [org, res.locals.member],
      ),
    );
    const learners = rows.rows.map((r) => ({
      id: r.member,
      completed: adventures.filter(
        (p) =>
          r.assigned.includes(p.number) && advance(p, r.log ?? []).complete,
      ).length,
      total: r.assigned.length,
    }));
    res.json({
      learners,
      completed: learners.reduce((n, r) => n + r.completed, 0),
      total: learners.reduce((n, r) => n + r.total, 0),
    });
  });
  api.delete("/profile", async (_, res) => {
    await tx((q) => q("delete from profiles where id=$1", [res.locals.member]));
    res.sendStatus(204);
  });
  app.use(((err, req, res, next) => {
    res.sendStatus(
      err instanceof z.ZodError || err instanceof SyntaxError ? 400 : 503,
    );
  }) as express.ErrorRequestHandler);
  return app;
}
