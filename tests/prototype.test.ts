import { expect, it } from "vitest";
import { createHash, pbkdf2Sync } from "node:crypto";
import { tmpdir } from "node:os";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { publish, validate, newest } from "../scripts/prototype-vault.mjs";
import { seal, openVault } from "../src/vault";
import { samples } from "../src/samples";

const current = {
  id: 5,
  created_at: "2026-03-03T00:00:00Z",
  size: 500,
  name: "new.vault",
  state: "uploaded",
};
it("publishes the latest sealed asset and keeps local decryption compatible", async () => {
  const root = mkdtempSync(join(tmpdir(), "cc-vault-"));
  copyFileSync("public/prototype.json", root + "/prototype.json");
  try {
    const pass = crypto.randomUUID();
    const data = Buffer.from(await seal(samples(), pass));
    const digest = createHash("sha256").update(data).digest("hex");
    const asset = { ...current, size: data.length, digest: "sha256:" + digest };
    const get = async (path: string) => {
      if (path === "releases/tags/studio-prototype")
        return { id: 7, tag_name: "studio-prototype" };
      if (path.startsWith("releases/7/assets?"))
        return [
          { ...current, id: 1, created_at: "2026-01-01T00:00:00Z" },
          asset,
        ];
      if (path === "releases/assets/5") return data;
      throw Error();
    };
    await publish(root, get);
    expect(JSON.parse(readFileSync(root + "/prototype.json", "utf8"))).toEqual({
      digest,
    });
    const vault = readFileSync(
      root + "/prototype/" + digest + ".vault",
      "utf8",
    );
    expect((await openVault(vault, pass)).cards).toHaveLength(11);
    expect(() =>
      validate(
        Buffer.from(JSON.stringify({ ...JSON.parse(vault), secret: "bad" })),
      ),
    ).toThrow();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
it("fails closed on malformed, oversized, ambiguous or incomplete releases", () => {
  expect(() => validate(Buffer.from("plaintext"))).toThrow();
  expect(() => newest([current, current])).toThrow();
  expect(() => newest([{ ...current, size: 1000000000 }])).toThrow();
  expect(() => newest([{ ...current, state: "starter" }])).toThrow();
  expect(() => newest([])).toThrow();
});
it("uses local mode only for a missing release", async () => {
  const root = mkdtempSync(join(tmpdir(), "cc-vault-"));
  copyFileSync("public/prototype.json", root + "/prototype.json");
  try {
    await expect(
      publish(root, async () => {
        throw Error("network");
      }),
    ).rejects.toThrow();
    await publish(root, async () => null);
    expect(JSON.parse(readFileSync(root + "/prototype.json", "utf8"))).toEqual({
      digest: null,
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
it("publishes only the matching public key for the newest demo", async () => {
  const root = mkdtempSync(join(tmpdir(), "cc-public-"));
  try {
    const pass = crypto.randomUUID();
    const bytes = Buffer.from(await seal(samples(), pass));
    const sha = (b: Buffer) =>
      "sha256:" + createHash("sha256").update(b).digest("hex");
    const data = { ...current, size: bytes.length, digest: sha(bytes) };
    const digest = data.digest.slice(7);
    const { salt, iterations } = JSON.parse(bytes.toString());
    const raw = pbkdf2Sync(
      pass,
      Buffer.from(salt, "base64"),
      iterations,
      32,
      "sha256",
    ).toString("base64");
    const key = {
      ...current,
      id: 6,
      name: digest + ".public-key",
      size: 44,
      digest: sha(Buffer.from(raw)),
    };
    const run = async (name: string, content: string) => {
      copyFileSync("public/prototype.json", root + "/prototype.json");
      await publish(root, async (path: string) => {
        if (path.endsWith("studio-prototype"))
          return { id: 7, tag_name: "studio-prototype" };
        if (path.includes("?per_page"))
          return [data, { ...key, name, digest: sha(Buffer.from(content)) }];
        if (path.endsWith("/5")) return bytes;
        if (path.endsWith("/6")) return Buffer.from(content);
        throw Error();
      });
      return JSON.parse(readFileSync(root + "/prototype.json", "utf8"));
    };
    await expect(run(key.name, "x".repeat(44))).rejects.toThrow();
    await expect(
      run(key.name, Buffer.alloc(32).toString("base64")),
    ).rejects.toThrow();
    await expect(run("old.public-key", raw)).resolves.toEqual({ digest });
    rmSync(root + "/prototype", { recursive: true });
    await expect(run(key.name, raw)).resolves.toEqual({
      digest,
      publicKey: raw,
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
