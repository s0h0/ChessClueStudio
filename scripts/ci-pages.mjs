// Runs before dependency installation. Only the push to main can consult the
// Actions API, and no files from a previous run are executed in that job.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const sha = (value) => createHash("sha256").update(value).digest("hex");
export const buildKey = (tree, parents, env) =>
  sha(
    JSON.stringify([
      tree,
      parents,
      env.VITE_OIDC_AUTHORITY,
      env.VITE_OIDC_CLIENT,
      env.VITE_COMMERCE_API,
      env.VITE_ROOM_SERVER,
      env.VITE_PEER_SERVER,
      env.VITE_ICE_URL,
      env.VITE_ROOM_REPORT_URL,
    ]),
  );

export function artifactDigest(root) {
  if (!lstatSync(root).isDirectory())
    throw Error("Unexpected public artifact root");
  const paths = readdirSync(root, { recursive: true }).sort();
  const files = [];
  for (const path of paths) {
    const file = join(root, path);
    const stat = lstatSync(file);
    if (
      path.split("/").some((part) => part.startsWith(".")) ||
      /\.(csv|xlsx|vault|pem|key|sqlite|db)$/i.test(path) ||
      !(stat.isFile() || stat.isDirectory())
    )
      throw Error("Unexpected public artifact entry");
    if (stat.isFile()) files.push([path, sha(readFileSync(file))]);
  }
  for (const entry of [
    "index.html",
    "spiel/index.html",
    "journey/index.html",
    "coach/index.html",
  ])
    if (!files.some(([path]) => path === entry))
      throw Error("Missing " + entry);
  return sha(JSON.stringify(files));
}

export function findVerified({ repo, commit, parents, key }, api) {
  if (parents.length !== 2) return;
  const [base, head] = parents;
  const merged = api("commits/" + commit + "/pulls").find(
    (p) =>
      p.merged_at &&
      p.merge_commit_sha === commit &&
      p.base.ref === "main" &&
      p.base.sha === base &&
      p.head.sha === head &&
      p.head.repo?.full_name === repo,
  );
  if (!merged || !Number.isSafeInteger(merged.number)) return;
  const { workflow_runs: runs } = api(
    "actions/workflows/pages.yml/runs?event=pull_request&status=success&head_sha=" +
      head +
      "&per_page=10",
  );
  for (const run of runs) {
    if (
      run.event !== "pull_request" ||
      run.conclusion !== "success" ||
      run.head_sha !== head ||
      run.head_repository?.full_name !== repo ||
      run.path !== ".github/workflows/pages.yml" ||
      !Number.isSafeInteger(run.id)
    )
      continue;
    const prefix =
      "site-" + merged.number + "-" + run.run_attempt + "-" + key + "-";
    const path = "actions/runs/" + run.id;
    const { artifacts } = api(path + "/artifacts");
    const matches = artifacts.filter(
      (a) =>
        !a.expired &&
        a.name.startsWith(prefix) &&
        /^[a-f0-9]{64}$/.test(a.name.slice(prefix.length)),
    );
    if (matches.length !== 1) continue;
    const { jobs } = api(path + "/jobs");
    const required = [
      "build",
      "browser (chromium)",
      "browser (firefox)",
      "browser (webkit)",
      "rooms",
      "verify",
    ];
    if (
      required.every((name) =>
        jobs.some((j) => j.name === name && j.conclusion === "success"),
      )
    )
      return { id: run.id, name: matches[0].name };
  }
}

function identity() {
  const header = execFileSync("git", ["cat-file", "-p", "HEAD"], {
    encoding: "utf8",
  }).split("\n\n")[0];
  const tree = header.match(/^tree (\w+)$/m)[1];
  const parents = Array.from(header.matchAll(/^parent (\w+)$/gm), (m) => m[1]);
  return {
    repo: process.env.GITHUB_REPOSITORY,
    commit: process.env.GITHUB_SHA,
    parents,
    key: buildKey(tree, parents, process.env),
  };
}

function run() {
  const [command, name] = process.argv.slice(2);
  if (command === "check") return check("dist", name);
  if (command === "lookup" || command === "package") {
    processBuild(command);
  } else throw Error("Unknown CI command");
}

export function check(root, name) {
  const digest = artifactDigest(root);
  if (
    !/^site-\d+-\d+-[a-f0-9]{64}-[a-f0-9]{64}$/.test(name) ||
    !name.endsWith("-" + digest)
  )
    throw Error("Downloaded build differs from the checked candidate");
}
function processBuild(command) {
  const input = identity();
  const output = (key, value) =>
    appendFileSync(process.env.GITHUB_OUTPUT, key + "=" + value + "\n");
  if (command === "package") {
    output(
      "name",
      "site-" +
        (process.env.PR_NUMBER || "0") +
        "-" +
        process.env.GITHUB_RUN_ATTEMPT +
        "-" +
        input.key +
        "-" +
        artifactDigest("dist"),
    );
  } else if (command === "lookup") {
    let candidate;
    try {
      candidate = findVerified(input, (path) =>
        JSON.parse(
          execFileSync("gh", ["api", "repos/" + input.repo + "/" + path], {
            encoding: "utf8",
            timeout: 12000,
          }),
        ),
      );
    } catch {
      console.warn(
        "Could not verify prior CI evidence. Running all checks locally in this workflow.",
      );
    }
    if (candidate) {
      console.log("Using verified PR artifact from run " + candidate.id);
      output("id", candidate.id);
      output("name", candidate.name);
    } else console.log("No exact verified PR build found. Running all checks.");
  } else throw Error("Unknown CI command");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run();
