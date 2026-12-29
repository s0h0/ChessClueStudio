import type { Message } from "./hub";

// PeerJS JSON rejects messages at 16,300 bytes. Ordered reliable channels
// let us send bounded pieces of the same snapshot without parallel queues.
const chunk = 3000;
const maxParts = 32;
const encoder = new TextEncoder();
export function sendSnapshot(
  message: Message,
  send: (packet: unknown) => void,
) {
  const json = JSON.stringify(message);
  if (encoder.encode(json).length < 15000) return send(message);
  const parts = Math.ceil(json.length / chunk);
  if (parts > maxParts)
    return send({ error: "Dieser Raum ist nicht verfügbar." });
  for (let i = 0; i < parts; i++) {
    send({ part: i, parts, text: json.slice(i * chunk, (i + 1) * chunk) });
  }
}

// One decoder per connection. Reassembled data still goes through incoming.
export function decoder(receive: (m: Message) => void, reject: () => void) {
  const pieces: string[] = [];
  let total = 0;
  function invalid() {
    pieces.length = 0;
    total = 0;
    reject();
  }
  return (packet: unknown) => {
    if (!packet || typeof packet !== "object") return invalid();
    if (!("part" in packet)) {
      if (pieces.length) return invalid();
      return receive(packet as Message);
    }
    const { part, parts, text } = packet as Record<string, unknown>;
    if (
      part !== pieces.length ||
      typeof parts !== "number" ||
      !Number.isInteger(parts) ||
      parts < 2 ||
      parts > maxParts ||
      (total && total !== parts) ||
      typeof text !== "string" ||
      text.length > chunk ||
      !text.length
    )
      return invalid();
    total = parts;
    pieces.push(text);
    if (pieces.length === total) {
      let value;
      try {
        value = JSON.parse(pieces.join(""));
      } catch {
        return invalid();
      }
      pieces.length = 0;
      total = 0;
      if (!value || typeof value !== "object") return invalid();
      receive(value as Message);
    }
  };
}
