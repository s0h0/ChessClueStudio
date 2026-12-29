import { claimMail } from "../server/commerce/mail";
import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import Stripe from "stripe";
import { PGlite } from "@electric-sql/pglite";
import { commerce, transition, type Transaction } from "../server/commerce/api";

test("Starter Set inquiry migration preserves old rows, retries safely and keeps checkout restricted", async () => {
  const db = new PGlite();
  await db.exec(readFileSync("server/commerce/001.sql", "utf8"));
  const previous = crypto.randomUUID();
  await db.query(
    "insert into inquiries(id,product,email,message) values($1,6,$2,$3)",
    [previous, "existing@example.org", "Existing inquiry"],
  );
  const migration = readFileSync("server/commerce/002.sql", "utf8");
  await db.exec(migration);
  await db.exec(migration);
  expect(
    (await db.query("select product from inquiries where id=$1", [previous]))
      .rows,
  ).toEqual([{ product: 6 }]);
  const stripe = new Stripe("sk_test_stub");
  stripe.checkout.sessions.create = async () => {
    throw Error("No Starter Set checkout");
  };
  const tx: Transaction = (fn) =>
    db.transaction((c) => fn((s, p) => c.query(s, p)));
  const server = commerce({
    tx,
    site: "https://example.org/",
    support: "support@example.org",
    inquiries: true,
    stripe,
    secret: "whsec_fixture",
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base =
    "http://127.0.0.1:" + (server.address() as any).port + "/api/v1/";
  const id = crypto.randomUUID();
  const post = (path: string, body: unknown) =>
    fetch(base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": id },
      body: JSON.stringify(body),
    });
  try {
    const body = {
      product: 7,
      email: "guest@example.org",
      message: "Starter Set?",
    };
    for (let i = 0; i < 2; i++)
      expect((await post("inquiries", body)).status).toBe(202);
    expect((await db.query("select subject from outbox")).rows).toEqual([
      { subject: "ChessClue Starter Set" },
    ]);
    expect(
      (await db.query("select product from inquiries where id=$1", [id])).rows,
    ).toEqual([{ product: 7 }]);
    expect(
      (await post("inquiries", { ...body, message: "Changed retry" })).status,
    ).toBe(409);
    for (const product of [0, 8])
      expect((await post("inquiries", { ...body, product })).status).toBe(400);
    expect((await post("checkout", { product: 7, country: "DE" })).status).toBe(
      400,
    );
    expect((await db.query("select * from orders")).rows).toHaveLength(0);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
    await db.close();
  }
}, 30000);

test("PostgreSQL: retries, test checkout, shipping, refunds and tenant boundaries", async () => {
  const db = new PGlite();
  await db.exec(readFileSync("server/commerce/001.sql", "utf8"));
  const tx: Transaction = (fn) =>
    db.transaction((c) => fn((s, p) => c.query(s, p)));
  const [learner, teacher, other, org, id, attempt] = Array.from(
    { length: 6 },
    () => crypto.randomUUID(),
  );
  const stripe = new Stripe("sk_test_stub"),
    secret = "whsec_fixture";
  stripe.checkout.sessions.create = async (data: any) => {
    expect(data.line_items[0].price_data.unit_amount).toBe(2900);
    expect(data.shipping_address_collection.allowed_countries).toEqual(["DE"]);
    return {
      id: "cs_test_1",
      url: "https://checkout.stripe.com/test",
      livemode: false,
    } as any;
  };
  const server = commerce({
    tx,
    site: "https://example.org/",
    support: "support@example.org",
    inquiries: true,
    chat: true,
    stripe,
    secret,
    identity: async (t) => t,
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base =
    "http://127.0.0.1:" + (server.address() as any).port + "/api/v1/";
  const call = (path: string, data?: unknown, user = learner, sig = "") =>
    fetch(base + path, {
      method: data ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": id,
        Authorization: "Bearer " + user,
        "stripe-signature": sig,
      },
      body: JSON.stringify(data),
    });
  try {
    expect(
      (await (await call("products")).json()).products.map((v: any) => v.price),
    ).toEqual([2900, 4995, 1900, 19900, 99, 999, 199]);
    const inquiry = {
      product: 1,
      email: "guest@example.org",
      message: "Delivery?",
    };
    for (let i = 0; i < 2; i++)
      expect((await call("inquiries", inquiry)).status).toBe(202);
    expect((await call("inquiries", { ...inquiry, message: " " })).status).toBe(
      400,
    );
    expect((await call("checkout", { product: 1, country: "AT" })).status).toBe(
      400,
    );
    expect((await call("checkout", { product: 1, country: "DE" })).status).toBe(
      200,
    );
    expect((await call("orders/" + id, undefined, id)).status).toBe(404);
    expect((await call("orders/" + id)).status).toBe(200);
    expect(
      (await call("checkout", { product: 1, country: "DE" }, other)).status,
    ).toBe(409);
    expect(await tx((q) => transition(q, id, "ship", "shipped"))).toBe(false);
    const session = {
      id: "cs_test_1",
      client_reference_id: id,
      amount_total: 2900,
      currency: "eur",
      payment_status: "paid",
      payment_intent: "pi_test",
      collected_information: {
        shipping_details: { address: { country: "DE" } },
      },
      customer_details: { email: inquiry.email },
    };
    const paid = {
      id: "evt_1",
      type: "checkout.session.completed",
      livemode: false,
      data: { object: session },
    };
    const deliver = (event: unknown) =>
      call(
        "webhooks/stripe",
        event,
        learner,
        stripe.webhooks.generateTestHeaderString({
          payload: JSON.stringify(event),
          secret,
        }),
      );
    expect((await call("webhooks/stripe", paid)).status).toBe(400);
    for (const event of [paid, paid, { ...paid, id: "evt_2" }])
      expect((await deliver(event)).status).toBe(200);
    expect(await tx((q) => transition(q, id, "ship", "shipped"))).toBe(true);
    expect(
      (
        await deliver({
          id: "evt_3",
          type: "charge.refunded",
          livemode: false,
          data: { object: { refunded: true, payment_intent: "pi_test" } },
        })
      ).status,
    ).toBe(200);
    await deliver(paid);
    expect((await db.query("select status from orders")).rows).toEqual([
      { status: "refunded" },
    ]);
    expect((await db.query("select * from outbox")).rows).toHaveLength(4);
    const nextMail = (enabled: boolean) =>
      tx((q) => claimMail(q, enabled, "sink@example.org"));
    for (let i = 0; i < 3; i++)
      expect((await nextMail(false)).recipient).toBe("sink@example.org");
    expect(await nextMail(false)).toBeUndefined();
    const pending = await nextMail(true);
    expect(pending.recipient).toBe("support@example.org");
    expect(pending.attempts).toBe(1);
    const evidence = [
      {
        id: "exercise",
        sequence: 1,
        attempt,
        revision: "old",
        help: false,
        answer: "d5",
      },
    ];
    expect((await call("progress/sync", evidence)).status).toBe(403);
    for (const who of [learner, teacher])
      expect((await call("consent", { consent: true }, who)).status).toBe(204);
    for (let i = 0; i < 2; i++)
      expect((await call("progress/sync", evidence)).status).toBe(204);
    const conflicting = [
      { ...evidence[0], attempt: crypto.randomUUID(), answer: "c4" },
    ];
    expect((await call("progress/sync", conflicting)).status).toBe(409);
    expect(await (await call("progress")).json()).toEqual(evidence);
    await db.query(
      "insert into memberships(org,member,role) values($1,$2,'learner'),($1,$3,'teacher')",
      [org, learner, teacher],
    );
    expect(
      (await (await call("classes/" + org, undefined, teacher)).json())
        .learners,
    ).toHaveLength(0);
    await db.query("insert into assignments values($1,3)", [org]);
    expect(
      (await call("classes/" + org + "/sharing", { sharing: true })).status,
    ).toBe(204);
    expect(
      (await (await call("classes/" + org, undefined, teacher)).json()).total,
    ).toBe(1);
    for (const user of [other, learner, teacher])
      expect(
        (await (await call("classes/" + org, undefined, user)).json()).learners,
      ).toHaveLength(user === teacher ? 1 : 0);
    expect((await call("support")).status).toBe(403);
    await db.query("update profiles set role='adult' where id=$1", [learner]);
    await db.query("update profiles set role='support' where id=$1", [teacher]);
    const post = { id: crypto.randomUUID(), body: "Is the shop open?" };
    for (let i = 0; i < 2; i++)
      expect((await call("support/" + learner, post)).status).toBe(204);
    expect((await call("support/" + teacher)).status).toBe(403);
    expect(
      await (await call("support/" + learner, undefined, teacher)).json(),
    ).toHaveLength(1);
    await call("consent", { consent: false });
    expect(await (await call("progress")).json()).toEqual([]);
  } finally {
    server.close();
    await db.close();
  }
}, 30000);
