import { expect, test, vi } from "vitest";
import { probe } from "../scripts/room-monitor.mjs";
test("no incident after a recovered join", async () => {
  const pause = vi.fn();
  expect(
    await probe(
      vi.fn().mockReturnValueOnce("join").mockReturnValue(null),
      pause,
    ),
  ).toEqual({ healthy: true, failures: ["join"] });
  expect(pause).toHaveBeenCalledWith(15000);
});
test("only fixed stages escape even after two failures", async () => {
  const run = vi
    .fn()
    .mockReturnValueOnce("private text")
    .mockReturnValue("ranking");
  expect(await probe(run, vi.fn())).toEqual({
    healthy: false,
    failures: ["setup", "ranking"],
  });
  expect(run).toHaveBeenCalledTimes(2);
});

test("opt-in is scoped to the page and throttles reports", async () => {
  vi.stubEnv("VITE_ROOM_REPORT_URL", "https://test.example");
  const send = vi.fn().mockRejectedValue(new Error("offline"));
  vi.stubGlobal("fetch", send);
  try {
    const { reportFailure, allowReports } =
      await import("../src/online/report");
    await reportFailure("join");
    expect(send).not.toHaveBeenCalled();
    allowReports(true);
    await reportFailure("join");
    await reportFailure("create");
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toBe("https://test.example/join");
    expect(send.mock.calls[0][1]).toMatchObject({
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
    });
    expect(send.mock.calls[0][1].body).toBeUndefined();
    allowReports(false);
  } finally {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  }
});

test("collector rejects unknown input, bounds counters and protects aggregate", async () => {
  const { DatabaseSync } = await import("node:sqlite");
  const { readFileSync } = await import("node:fs");
  const worker = (await import("../monitoring/worker.mjs")).default;
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("monitoring/schema.sql", "utf8"));
  const env = {
    LIMIT: { limit: vi.fn().mockResolvedValue({ success: true }) },
    READ_TOKEN: "test",
    DB: {
      prepare: (sql: string) => ({
        bind: (...args: number[]) => ({
          first: () => db.prepare(sql).get(...args),
          run: () => db.prepare(sql).run(...args),
        }),
      }),
    },
  };
  const post = (path: string, body?: string) =>
    worker.fetch(
      new Request("https://test.example/" + path, {
        method: "POST",
        headers: { Origin: "https://s0h0.github.io" },
        body,
      }),
      env,
    );
  const read = async (token: string) =>
    worker.fetch(
      new Request("https://test.example/status", {
        headers: { Authorization: "Bearer " + token },
      }),
      env,
    );
  env.LIMIT.limit.mockResolvedValueOnce({ success: false });
  expect((await post("join")).status).toBe(429);
  expect((await post("other")).status).toBe(400);
  expect((await post("join", "name")).status).toBe(400);
  expect((await read("other")).status).toBe(400);
  vi.useFakeTimers();
  try {
    for (let i = 0; i < 5; i++) {
      expect((await post("join")).status).toBe(204);
      vi.advanceTimersByTime(300000);
    }
    expect(db.prepare("SELECT count(*) AS n FROM counts").get()?.n).toBe(3);
    await post("join");
    expect(await (await read("test")).json()).toEqual({ alert: true });
    vi.advanceTimersByTime(900000);
    expect(await (await read("test")).json()).toEqual({ alert: false });
  } finally {
    vi.useRealTimers();
    db.close();
  }
});
test("invalid origins disable reporting", async () => {
  const { reportOrigin } = await import("../src/online/report");
  for (const invalid of [
    "https://999.999.999.999",
    "http://test.example",
    "https://test.example/path",
  ])
    expect(reportOrigin(invalid)).toBe("");
});

test("incident workflow opens once, rejects free text and closes on recovery", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(".github/workflows/room-monitor.yml", "utf8")
    .split("script: |\n")[1]
    .split("\n  field:")[0];
  const execute = new Function(
    "github",
    "context",
    "process",
    "core",
    "return (async()=>{" + source + "})()",
  );
  const issues = { create: vi.fn(), update: vi.fn() };
  const paginate = vi.fn().mockResolvedValue([]);
  const core = { setFailed: vi.fn() };
  const run = (REPORT: string, RESULT = "failure") =>
    execute(
      { paginate, rest: { issues } },
      {
        repo: { owner: "org", repo: "repo" },
        serverUrl: "https://github.com",
        runId: 1,
      },
      { env: { REPORT, RESULT } },
      core,
    );
  await run("private content");
  expect(core.setFailed).toHaveBeenCalledOnce();
  await run("join / join");
  const title = issues.create.mock.calls[0][0].title;
  paginate.mockResolvedValue([{ title, number: 8, user: { id: 41898282 } }]);
  await run("join / join");
  expect(issues.create).toHaveBeenCalledOnce();
  await run("join / OK", "success");
  expect(issues.update).toHaveBeenCalledWith(
    expect.objectContaining({ state: "closed", issue_number: 8 }),
  );
});
