import { it, expect } from "vitest";
import {
  artifactDigest,
  buildKey,
  check,
  findVerified,
} from "../scripts/ci-pages.mjs";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function fixture() {
  const repo = "owner/studio",
    parents = ["base", "head"];
  const key = buildKey("tree", parents, {});
  const context = { repo, parents, commit: "merge", key };
  const pr = {
    number: 7,
    merged_at: "date",
    merge_commit_sha: "merge",
    base: { ref: "main", sha: "base" },
    head: { sha: "head", repo: { full_name: repo } },
  };
  const run = {
    id: 123,
    run_attempt: 1,
    event: "pull_request",
    conclusion: "success",
    path: ".github/workflows/pages.yml",
    head_sha: "head",
    head_repository: { full_name: repo },
  };
  const artifact = {
    name: "site-7-1-" + key + "-" + "a".repeat(64),
    expired: false,
  };
  const jobs = [
    "build",
    "browser (chromium)",
    "browser (firefox)",
    "browser (webkit)",
    "rooms",
    "verify",
  ].map((name) => ({ name, conclusion: "success" }));
  const artifacts = [artifact];
  function lookup() {
    return findVerified(context, (path) => {
      if (path === "commits/merge/pulls") return [pr];
      if (path === "actions/runs/123/artifacts") return { artifacts };
      if (path === "actions/runs/123/jobs") return { jobs };
      if (path.startsWith("actions/workflows/pages.yml/runs?"))
        return { workflow_runs: [run] };
      throw Error("Unexpected route");
    });
  }
  return { pr, context, run, artifact, artifacts, jobs, lookup };
}
it("promotes a complete matching PR only", () => {
  const { lookup, artifact } = fixture();
  expect(lookup()).toEqual({ id: 123, name: artifact.name });
});
it("requires every browser, multiplayer and final check", () => {
  const { lookup, jobs } = fixture();
  for (const job of jobs) {
    job.conclusion = "skipped";
    expect(lookup()).toBeUndefined();
    job.conclusion = "success";
  }
});
it("rejects foreign, stale, incomplete and expired candidates", () => {
  for (const change of [
    (f) => (f.pr.head.repo.full_name = "other/repo"),
    (f) => (f.run.head_repository.full_name = "other/repo"),
    (f) => (f.run.event = "push"),
    (f) => (f.run.path = "unrelated"),
    (f) => (f.run.conclusion = "cancelled"),
    (f) => (f.run.head_sha = "other"),
    (f) => (f.pr.merged_at = null),
    (f) => (f.pr.base.sha = "stale"),
    (f) => f.context.parents.pop(),
    (f) => (f.context.key = buildKey("changed", f.context.parents, {})),
    (f) =>
      (f.context.key = buildKey("tree", f.context.parents, {
        VITE_ROOM_SERVER: "changed",
      })),
    (f) => f.run.run_attempt++,
    (f) => f.pr.number++,
    (f) => f.artifacts.push(f.artifact),
    (f) => (f.artifact.expired = true),
  ]) {
    const f = fixture();
    change(f);
    expect(f.lookup()).toBeUndefined();
  }
});
it("detects changed bytes, missing pages, confidential files and links", () => {
  const root = mkdtempSync(join(tmpdir(), "pages-check-"));
  try {
    expect(() => artifactDigest(root)).toThrow(/Missing/);
    for (const page of ["", "spiel", "journey", "coach"]) {
      mkdirSync(join(root, page), { recursive: true });
      writeFileSync(join(root, page, "index.html"), "public");
    }
    const digest = artifactDigest(root);
    const candidate = "site-7-1-" + "1".repeat(64) + "-" + digest;
    check(root, candidate);
    const link = join(root, "alias");
    symlinkSync(join(root, "coach"), link);
    expect(() => artifactDigest(link)).toThrow(/root/);
    rmSync(link);
    writeFileSync(join(root, "index.html"), "changed");
    expect(() => check(root, candidate)).toThrow(/differs/);
    expect(artifactDigest(root)).not.toBe(digest);
    for (const file of [
      "bad.VAULT",
      ".env.local",
      "data.csv",
      "data.xlsx",
      "key.pem",
      "link",
    ]) {
      const path = join(root, file);
      if (file === "link") symlinkSync("index.html", path);
      else writeFileSync(path, "synthetic");
      expect(() => artifactDigest(root)).toThrow(/Unexpected/);
      rmSync(path);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
