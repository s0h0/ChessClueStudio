import { Router } from "express";
import { z } from "zod";
import type { Transaction } from "./api.ts";
export function supportChat(tx: Transaction, available: boolean) {
  const router = Router();
  // Roles are provisioned by the operator. Children and unverified users use the guardian contact path.
  router.use(async (req, res, next) => {
    if (!available) return res.sendStatus(503);
    const user = await tx((q) =>
      q("select role from profiles where id=$1", [res.locals.member]),
    );
    const role = user.rows[0]?.role;
    if (!["support", "adult"].includes(role)) return res.sendStatus(403);
    res.locals.staff = role === "support";
    next();
  });
  router.get("/", async (_, res) => {
    const clients = res.locals.staff
      ? (
          await tx((q) =>
            q(
              "select client,max(sent_at) from support_posts where sent_at>now()-interval '30 days' group by client order by max(sent_at) desc limit 100",
            ),
          )
        ).rows.map((r) => r.client)
      : [res.locals.member];
    res.json({ clients, staff: res.locals.staff });
  });
  router.use("/:id", async (req, res, next) => {
    const id = z.uuid().parse(req.params.id);
    if (!res.locals.staff && res.locals.member !== id)
      return res.sendStatus(403);
    res.locals.client = id;
    next();
  });
  router.get("/:id", async (_, res) => {
    const data = await tx((q) =>
      q(
        "select staff,body,sent_at from support_posts where client=$1 and sent_at>now()-interval '30 days' order by sent_at desc limit 50",
        [res.locals.client],
      ),
    );
    res.json(data.rows.reverse());
  });
  router.post("/:id", async (req, res) => {
    const { id, body } = z
      .strictObject({ id: z.uuid(), body: z.string().trim().min(1).max(1000) })
      .parse(req.body);
    const result = await tx((q) =>
      q(
        `insert into support_posts(id,client,staff,body) select $1,$2,$3,$4 from profiles where id=$2 and role='adult'
 on conflict(id) do update set id=excluded.id where support_posts.client=excluded.client and support_posts.body=excluded.body and support_posts.staff=excluded.staff returning id`,
        [id, res.locals.client, res.locals.staff, body],
      ),
    );
    res.sendStatus(result.rows.length ? 204 : 409);
  });
  return router;
}
