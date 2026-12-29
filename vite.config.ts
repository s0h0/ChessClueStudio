import { copyFileSync } from "node:fs";
for (const file of [
  "Copying.txt",
  "bin/stockfish-19-lite-single.js",
  "bin/stockfish-19-lite-single.wasm",
])
  copyFileSync(
    "node_modules/stockfish/" + file,
    "public/fish/" + file.split("/").pop(),
  );
export default {
  base: "./",
  build: {
    rollupOptions: {
      input: [
        "index.html",
        "journey/index.html",
        "account/index.html",
        "spiel/index.html",
        "coach/index.html",
      ],
    },
  },
};
