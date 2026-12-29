import { parse, type Project } from "./model.ts";
const encoding = new TextEncoder();
export function encode(data: Uint8Array) {
  let s = "";
  for (let i = 0; i < data.length; i += 32000)
    s += String.fromCharCode(...data.subarray(i, i + 32000));
  return btoa(s);
}
const decode = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
const iterations = 600000;
async function key(pass: string, salt: Uint8Array<ArrayBuffer>) {
  if (!crypto.subtle) throw Error("Use HTTPS or localhost");
  const material = await crypto.subtle.importKey(
    "raw",
    encoding.encode(pass),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function seal(p: Project, pass: string) {
  if (pass.trim().length < 14)
    throw Error("Use a strong passphrase of at least 14 characters");
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(pass, salt),
    encoding.encode(JSON.stringify(parse(p))),
  );
  return JSON.stringify({
    version: 1,
    iterations,
    salt: encode(salt),
    iv: encode(iv),
    data: encode(new Uint8Array(data)),
  });
}
export async function openVault(text: string, pass: string | CryptoKey) {
  return readVault(text, pass);
}
// Local migration audits compare the authenticated source with the normalized project.
export async function readVault(
  text: string,
  pass: string | CryptoKey,
  inspect?: (cards: Project["cards"]) => void,
) {
  try {
    const v = JSON.parse(text),
      iv = decode(v.iv),
      salt = decode(v.salt);
    if (
      v.version !== 1 ||
      v.iterations !== iterations ||
      iv.length !== 12 ||
      salt.length !== 16
    )
      throw Error();
    const bytes = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      typeof pass === "string" ? await key(pass, salt) : pass,
      decode(v.data),
    );
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    const before =
      inspect && Array.isArray(raw?.cards)
        ? structuredClone(raw.cards)
        : undefined;
    const project = parse(raw);
    if (before) inspect?.(before);
    return project;
  } catch {
    throw Error("Cannot unlock. Check the file and passphrase.");
  }
}
