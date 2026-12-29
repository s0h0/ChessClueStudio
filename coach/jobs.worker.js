import { protect } from "./consequences.js";
import { batch, validateItem, derive } from "./evidence.js";
import { repertoire } from "./opening.js";
import { decode } from "./library.js";
const handlers = {
  protect: ({ root, moves, code }) => protect(root, moves, code),
  diagnose: batch,
  derive,
  validateItem,
  decode,
  repertoire: ({ text, name }) => repertoire(text, name),
};
self.onmessage = ({ data: { type, payload } }) => {
  try {
    self.postMessage({ result: handlers[type](payload) });
  } catch (error) {
    self.postMessage({
      error:
        type === "protect"
          ? "Nicht geprüft"
          : String(error.message).slice(0, 160),
    });
  }
};
