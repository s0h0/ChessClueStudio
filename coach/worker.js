import { suggest } from "./engine.js";
self.onmessage = ({ data }) => self.postMessage(suggest(data.fen, data.depth));
