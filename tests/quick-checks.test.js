import { it, expect } from "vitest";
import { plan } from "../scripts/quick-checks.mjs";
it("selects changed tests and skips deleted paths", () => {
  const scope = plan(
    [
      "tests/new.test.ts",
      "tests/deleted.test.ts",
      "e2e/new.spec.ts",
      "e2e/old.spec.ts",
    ],
    (p) => p.includes("new"),
  );
  expect(scope.unit).toContain("tests/new.test.ts");
  expect(scope.unit).not.toContain("tests/deleted.test.ts");
  expect(scope.browser).toEqual(["new\\.spec\\.ts "]);
});
it("reserves expensive regressions for the night", () => {
  expect(plan(["README.md", "e2e/reference.spec.ts"]).browser).toEqual([]);
  const ui = plan(["src/style.css"]);
  expect(ui).toMatchObject({ rooms: false, server: false, pdf: false });
  expect(ui.browser).toHaveLength(1);
  expect(plan(["server/commerce/start.ts"])).toMatchObject({
    server: true,
    rooms: false,
  });
  expect(plan(["src/online/game.ts"]).rooms).toBe(true);
  expect(plan(["server/index.ts"]).rooms).toBe(true);
  const pdf = plan(["src/layout.tsx"]);
  expect(pdf.pdf).toBe(true);
  expect(plan(["public/ChessClue-Geschichtenkarte-A6.pdf"]).staticPdf).toBe(true);
  for (const name of ["proof", "duplex and screenshots"])
    expect("chromium studio.spec.ts " + name).toMatch(
      new RegExp(pdf.browser.join("|")),
    );
});

it("keeps all main pushes eligible and scheduled regressions isolated from Pages", async () => {
  const { readFileSync } = await import("node:fs");
  const workflow = (name) =>
    readFileSync(".github/workflows/" + name + ".yml", "utf8");
  expect(
    workflow("pages").split("\n  push:\n")[1].split("  workflow_dispatch:")[0],
  ).not.toContain("paths");
  const nightly = workflow("nightly");
  expect(nightly).toContain("cron: '0 3 * * *'");
  expect(nightly).toContain("timezone: Europe/Berlin");
  expect(nightly).toContain("[chromium, firefox, webkit]");
  expect(nightly).not.toMatch(
    /deploy-pages|pages: write|id-token: write|prototype-vault/,
  );
  expect(workflow("room-monitor")).toContain('cron: "7 * * * *"');
});
it("reports one nightly issue, updates on recurrence and closes on recovery", async () => {
  const { readFileSync } = await import("node:fs");
  const script = readFileSync(".github/workflows/nightly.yml", "utf8").split(
    "script: |\n",
  )[1];
  const execute = new Function(
    "github",
    "context",
    "process",
    "return (async()=>{" + script + "})()",
  );
  const created = [],
    updated = [];
  const issues = {
    create: async (x) =>
      created.push({ ...x, number: 8, user: { id: 41898282 } }),
    update: async (x) => updated.push(x),
  };
  const run = (browser, runId) =>
    execute(
      { paginate: async () => created, rest: { issues } },
      {
        repo: { repo: "studio", owner: "org" },
        serverUrl: "https://github.com",
        runId,
      },
      { env: { BUILD: "success", BROWSER: browser, ROOMS: "success" } },
    );
  await run("failure", 1);
  await run("failure", 2);
  await run("success", 3);
  expect(created).toHaveLength(1);
  expect(updated[0].issue_number).toBe(8);
  expect(updated[0].body).toContain("/runs/2");
  expect(updated[1]).toMatchObject({ state: "closed", issue_number: 8 });
});

it("validates the public collection even for a data-only update", () => {
  const scope = plan(["public/ChessClueMaster.json"]);
  expect(scope.unit).toContain("tests/master-cards.test.ts");
  expect(scope.browser).toContain("prototype\\.spec\\.ts ");
});

it("keeps worksheet source and generated artifact changes in the focused gate", () => {
  for (const path of ["design/worksheets/mini-01.json", "public/worksheets/mini-01/worksheets.pdf", "src/worksheets/catalogue.json"]) {
    const scope = plan([path]);
    expect(scope.worksheets).toBe(true);
    expect(scope.unit).toContain("tests/worksheets.test.ts");
    expect(scope.browser).toContain("worksheets\\.spec\\.ts ");
  }
  expect(plan(["README.md"]).worksheets).toBe(false);
});

it("checks static PDF edits early without scheduling a renderer proof", () => {
  for (const file of [
    "public/Mini-Decks.pdf",
    "public/Regel-und-Fantasiekarten.pdf",
    "scripts/check-static-proofs.mjs",
  ]) {
    const scope = plan([file]);
    expect(scope).toMatchObject({ staticPdf: true, pdf: false });
    expect(scope.browser.join("|")).not.toContain("studio\\.spec");
  }
  expect(plan(["README.md"]).staticPdf).toBe(false);
  for (const file of ["src/layout.tsx", "src/Matching.tsx", "src/reaches.ts"])
    expect(plan([file])).toMatchObject({ staticPdf: true, pdf: true });
});

it("checks PDF text once before installation and leaves full proofs to nightly", async () => {
  const { readFileSync } = await import("node:fs");
  const pages = readFileSync(".github/workflows/pages.yml", "utf8");
  const early = "node scripts/check-static-proofs.mjs";
  expect(pages.split(early)).toHaveLength(2);
  expect(pages.indexOf(early)).toBeLessThan(pages.indexOf("run: npm ci"));
  expect(pages).toContain("node scripts/check-proofs.mjs --generated-only");
  expect(readFileSync(".github/workflows/nightly.yml", "utf8")).toMatch(
    /node scripts\/check-proofs\.mjs\s*$/m,
  );
});
