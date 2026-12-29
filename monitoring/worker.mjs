// Fixed 5-minute slots. Never persist request metadata or arbitrary text.
export default {
  async fetch(request, env) {
    const { pathname, search } = new URL(request.url);
    const origin = "https://s0h0.github.io";
    const bucket = Math.floor(Date.now() / 300000);
    if (
      request.method === "GET" &&
      pathname === "/status" &&
      env.READ_TOKEN &&
      request.headers.get("Authorization") === "Bearer " + env.READ_TOKEN
    ) {
      const row = await env.DB.prepare(
        "SELECT SUM(n) AS total FROM counts WHERE bucket BETWEEN ? AND ?",
      )
        .bind(bucket - 2, bucket)
        .first();
      return Response.json(
        { alert: row.total >= 3 },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    if (
      request.method !== "POST" ||
      request.headers.get("Origin") !== origin ||
      search ||
      request.body ||
      !/^\/(create|join|reconnect)$/.test(pathname)
    )
      return new Response(null, { status: 400 });
    if (!(await env.LIMIT.limit({ key: "room-reports" })).success)
      return new Response(null, { status: 429 });
    await env.DB.prepare(
      `INSERT INTO counts VALUES (?, ?, ?, 1)
      ON CONFLICT(phase,slot) DO UPDATE SET bucket=excluded.bucket,
      n=CASE WHEN counts.bucket=excluded.bucket THEN MIN(counts.n+1, 1000) ELSE 1 END`,
    )
      .bind(pathname.slice(1), bucket % 3, bucket)
      .run();
    return new Response(null, {
      status: 204,
      headers: { "Access-Control-Allow-Origin": origin },
    });
  },
};
