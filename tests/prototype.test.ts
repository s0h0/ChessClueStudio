import { expect, it } from "vitest";
import { createHash } from "node:crypto";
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
