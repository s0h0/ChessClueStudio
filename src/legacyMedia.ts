import type { Card } from "./model.ts";

export function mediaSlots(c: Card) {
  const raw = c.legacy;
  if (!raw) return [];
  const slots = [
    {
      field: "QuestionImage",
      name: raw.QuestionImage,
      value: c.picture,
      set: (s: string) => (c.picture = s),
    },
    {
      field: "AnswearImage",
      name: raw.AnswearImage,
      value: c.reverse,
      set: (s: string) => (c.reverse = s),
    },
  ];
  for (const [i, name] of (raw.QuestionOptions || "").split("#").entries()) {
    const option = c.options.find((o) => o.id === String(i));
    if (option && /\.(png|jpe?g)$/i.test(name.trim()))
      slots.push({
        field: "Choice " + (i + 1),
        name,
        value: option.image,
        set: (s) => (option.image = s),
      });
  }
  return slots
    .filter((s) => s.name?.trim())
    .map((s) => ({ ...s, name: s.name.trim().toLowerCase() }));
}

// Match only explicitly supplied files. Never open a path from a spreadsheet.
export async function restoreMedia<T extends { name: string }>(
  cards: Card[],
  files: T[],
  read: (file: T) => Promise<string>,
) {
  const slots = cards.flatMap((c) =>
    mediaSlots(c)
      .filter((s) => !s.value)
      .map((s) => ({ ...s, c })),
  );
  const byName = new Map<string, T[]>();
  for (const f of files) {
    const key = f.name.toLowerCase();
    byName.set(key, [...(byName.get(key) ?? []), f]);
  }
  const loaded = new Map<string, string>();
  for (const { name } of slots) {
    const matches = byName.get(name);
    if (!matches || loaded.has(name)) continue;
    if (matches.length > 1) throw Error("Duplicate asset name: " + name);
    loaded.set(name, await read(matches[0]));
  }
  let count = 0;
  for (const slot of slots) {
    const data = loaded.get(slot.name);
    if (!data) continue;
    slot.set(data);
    slot.c.approved = false;
    slot.c.checks = [];
    delete slot.c.reviewFingerprint;
    count++;
  }
  return count;
}
