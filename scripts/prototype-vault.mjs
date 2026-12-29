import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const limit = 90 * 1024 * 1024;
const invalid = () => {
  throw Error("Invalid prototype vault. Deployment stopped.");
};

export function validate(bytes) {
  if (!bytes.length || bytes.length > limit) invalid();
  let v;
  try {
    v = JSON.parse(bytes.toString("utf8"));
  } catch {
    invalid();
  }
  if (v?.version !== 1 || v.iterations !== 600000) invalid();
  for (const [field, length] of [
    ["salt", 16],
    ["iv", 12],
    ["data", 0],
  ]) {
    const value = v[field];
    if (typeof value !== "string") invalid();
    const decoded = Buffer.from(value, "base64");
    if (
      (length ? decoded.length !== length : decoded.length < 17) ||
      decoded.toString("base64") !== value
    )
      invalid();
  }
  // Accept only the exact serializer used by seal(). No extra fields or trailing bytes.
  const { version, iterations, salt, iv, data } = v;
  if (
    !Buffer.from(
      JSON.stringify({ version, iterations, salt, iv, data }),
    ).equals(bytes)
  )
    invalid();
}
export function newest(assets) {
  const candidates = assets.filter((a) => /\.vault$/i.test(a.name));
  if (
    !candidates.length ||
    candidates.some((a) => !Number.isFinite(Date.parse(a.created_at)))
  )
    invalid();
  candidates.sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );
  const [file, previous] = candidates;
  if (
    (previous &&
      Date.parse(previous.created_at) === Date.parse(file.created_at)) ||
    file.state !== "uploaded" ||
    !Number.isSafeInteger(file.id) ||
    !(file.size > 0 && file.size <= limit)
  )
    invalid();
  return file;
}
export async function publish(root, get) {
  const manifest = root + "/prototype.json";
  if (readFileSync(manifest, "utf8").trim() !== '{"digest":null}') invalid();
  const release = await get("releases/tags/studio-prototype", "optional");
  let digest = null;
  if (release) {
    if (
      release.draft ||
      release.tag_name !== "studio-prototype" ||
      !Number.isSafeInteger(release.id)
    )
      invalid();
    const assets = [];
    for (let page = 1; ; page++) {
      const items = await get(
        "releases/" + release.id + "/assets?per_page=100&page=" + page,
      );
      assets.push(...items);
      if (items.length < 100) break;
    }
    const asset = newest(assets);
    const bytes = await get("releases/assets/" + asset.id, "binary");
    validate(bytes);
    digest = createHash("sha256").update(bytes).digest("hex");
    if (bytes.length !== asset.size || asset.digest !== "sha256:" + digest)
      invalid();
    mkdirSync(root + "/prototype", { recursive: true });
    writeFileSync(root + "/prototype/" + digest + ".vault", bytes, {
      flag: "wx",
    });
  }
  if (digest) writeFileSync(manifest, JSON.stringify({ digest }));
  return digest;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const digest = await publish("dist", async (path, kind) => {
    const response = await fetch(
      "https://api.github.com/repos/" +
        process.env.GITHUB_REPOSITORY +
        "/" +
        path,
      {
        headers: {
          Accept:
            kind === "binary"
              ? "application/octet-stream"
              : "application/vnd.github+json",
          Authorization: "Bearer " + process.env.GH_TOKEN,
        },
        signal: AbortSignal.timeout(60000),
      },
    );
    if (kind === "optional" && response.status === 404) return null;
    if (!response.ok)
      throw Error("Prototype source unavailable: " + response.status);
    return kind === "binary"
      ? Buffer.from(await response.arrayBuffer())
      : response.json();
  });
  console.log(
    digest
      ? "Validated encrypted prototype " + digest
      : "No published prototype release. Local mode.",
  );
}
