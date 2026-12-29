import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Pure selection so the same policy applies to PR merge trees and main pushes.
export function plan(files, present = () => true) {
  const has = (re) => files.some((f) => re.test(f));
  const server = has(/^server\//);
  const worksheets = has(/^(design\/worksheets\/|src\/worksheets\/|public\/worksheets\/|e2e\/worksheets\.|tests\/worksheets\.)/);
  const rooms = has(
    /^(server\/(?!commerce\/)|src\/(online\/|live\.|match\.)|scripts\/check-(rooms|diagnostics)|e2e\/room\.)/,
  );
  const pdf = has(
    /^(src\/(pdf|preflight|PrintCheck|layout|modern|annotations|piece|board|illustration|Matching|reaches|playful|order)\.|public\/.*\.ttf$|scripts\/check-proofs\.|e2e\/annotations\.)/,
  );
  const staticPdf = pdf || has(
    /^(public\/((Mini-Decks|Regel-und-Fantasiekarten)\.pdf|ChessClue-(Regelkarte|Geschichtenkarte)-A6(\.pdf|-[12]\.(jpg|png)))|scripts\/check-static-proofs\.mjs)$/,
  );
  const unit = new Set(["tests/pages.test.js", "tests/prototype.test.ts"]);
  const browser = new Set();
  for (const path of files) {
    if (/^tests\/.*\.test\.[jt]sx?$/.test(path) && present(path))
      unit.add(path);
    if (
      /^e2e\/.*\.spec\.[jt]s$/.test(path) &&
      present(path) &&
      path !== "e2e/reference.spec.ts"
    )
      browser.add(escape(path.slice(4)) + " ");
  }
  if (has(/^server\/commerce\//)) unit.add("tests/commerce.test.ts");
  if (has(/^src\/(Shop|shop|Inquiry|Checkout)/)) {
    unit.add("tests/shop.test.ts");
    browser.add("shop\\.spec\\.ts ");
  }
  if (has(/^src\/(learning|pool|quality)\//)) unit.add("tests/academy.test.ts");
  if (has(/^src\/(main|routes|product|StudioPlay|style|learning\/Welcome)\./))
    unit.add("tests/navigation.test.ts");
  if (
    has(
      /^(src\/|coach\/|journey\/|account\/|spiel\/|index\.html|vite\.config|public\/|package(-lock)?\.json)/,
    )
  )
    browser.add("suite\\.spec\\.ts .*Suite and Lernen share");
  if (
    pdf ||
    has(
      /^(public\/ChessClueMaster\.json|src\/(model|bilingual|language|main)\.)/,
    )
  ) {
    unit.add("tests/bilingual.test.ts");
    browser.add("bilingual\\.spec\\.ts ");
  }
  if (files.includes("public/ChessClueMaster.json"))
    unit.add("tests/master-cards.test.ts");
  if (has(/^journey\//)) browser.add("journey\\.spec\\.ts ");
  if (has(/^coach\//)) browser.add("coach\\.spec\\.ts ");
  if (
    has(/^src\/(Master|vault|storage)\./) ||
    files.includes("public/ChessClueMaster.json")
  )
    browser.add("prototype\\.spec\\.ts ");
  if (
    has(/^src\/publishing\//) ||
    files.includes("docs/kdp.json") ||
    files.includes("design/kdp/cover-design.json")
  ) {
    unit.add("tests/publication.test.ts");
    browser.add("publication\\.spec\\.ts ");
  }
  if (pdf) {
    unit.add("tests/annotations.test.tsx");
    browser.add(
      "studio\\.spec\\.ts .*(proof|duplex and screenshots|overflow blocks proof)$",
    );
  }
  if (rooms) {
    unit.add("tests/online.test.ts");
    browser.add("room\\.spec\\.ts ");
  }
  if (worksheets) {
    unit.add("tests/worksheets.test.ts");
    unit.add("tests/worksheet-painting.test.ts");
    browser.add("worksheets\\.spec\\.ts ");
  }
  return { server, rooms, pdf, staticPdf, worksheets, unit: [...unit], browser: [...browser] };
}

function changes() {
  const base = process.env.BASE;
  if (/^[0-9a-f]{40}$/.test(base || "")) {
    try {
      return execFileSync(
        "git",
        ["diff", "--name-only", "--no-renames", "-z", base, "HEAD", "--"],
        { encoding: "utf8" },
      )
        .split("\0")
        .filter(Boolean);
    } catch {
      console.warn("Base unavailable. Checking all quick paths.");
    }
  }
  // Manual redeploys and rewritten history still exercise all high-risk paths.
  return [
    "server/index.ts",
    "server/commerce/index.ts",
    "src/layout.tsx",
    "src/learning/Welcome.tsx",
    "src/Master.tsx",
    "src/Shop.tsx",
    "coach/index.html",
  ];
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const scope = plan(changes(), existsSync);
  const run = (tool, args) =>
    execFileSync("node_modules/.bin/" + tool, args, { stdio: "inherit" });
  switch (process.argv[2]) {
    case "select":
      console.log(scope);
      for (const [k, v] of Object.entries({
        server: scope.server,
        rooms: scope.rooms,
        pdf: scope.pdf,
        staticPdf: scope.staticPdf,
        worksheets: scope.worksheets,
        browser: scope.browser.length > 0,
      }))
        appendFileSync(process.env.GITHUB_OUTPUT, k + "=" + v + "\n");
      break;
    case "unit":
      run("vitest", ["run", ...scope.unit]);
      break;
    case "browser":
      if (!scope.browser.length) throw Error("Missing browser selection");
      run("playwright", [
        "test",
        "--project=chromium",
        "--grep",
        scope.browser.join("|"),
      ]);
      break;
    default:
      throw Error("Unknown quick check");
  }
}
