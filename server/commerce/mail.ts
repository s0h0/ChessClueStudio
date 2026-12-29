import type { SQL } from "./api.ts";
export async function claimMail(q: SQL, inquiries: boolean, sink: string) {
  const msg = (
    await q(
      `update outbox set attempts=attempts+1,retry_at=now()+interval '5 minutes'
 where id=(select id from outbox where sent_at is null and attempts<6 and retry_at<=now()
 and (reply_to is null or $1::boolean) order by retry_at limit 1 for update skip locked) returning *`,
      [inquiries],
    )
  ).rows[0];
  if (!msg) return;
  return { ...msg, recipient: msg.reply_to === null ? sink : msg.recipient };
}
