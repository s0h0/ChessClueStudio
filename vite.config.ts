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
