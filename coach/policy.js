const learn = {
  timing: "now",
  detail: "short",
  help: "manual",
  arrows: "1",
  threats: "1",
  suggestions: "1",
  warning: "0",
  speech: "0",
};
export const presets = {
  learn,
  practice: { ...learn, timing: "reply" },
  check: {
    ...learn,
    timing: "end",
    detail: "long",
    help: "off",
    arrows: "0",
    threats: "0",
    suggestions: "0",
  },
};
export const defaults = {
  preset: "learn",
  ...learn,
  opening: "lesson",
  depth: "8",
  deviations: "3",
  book: "auto",
  startAt: "root",
};
export function configure(input) {
  const o = { ...defaults, ...input };
  if (!Object.hasOwn(presets, o.preset)) throw Error("Unbekannte Lernhilfe");
  if (o.preset === "check")
    Object.assign(o, presets.check, { speech: o.speech });
  if (o.preset !== "learn" || o.timing === "end") o.warning = "0";
  return o;
}
export function presetTitle(o) {
  return Object.entries(presets[o.preset]).some(([key, v]) => v !== o[key])
    ? "Individuell"
    : { learn: "Lernen", practice: "Üben", check: "Verständnis prüfen" }[
        o.preset
      ];
}
export function policy({ options: o, task, done }) {
  const check = o.preset === "check";
  const hidden =
    !done && (check || o.timing === "end" || (task && o.stage === "3"));
  const hints = !done && !hidden && o.help !== "off";
  return {
    check,
    hidden: !!hidden,
    hints,
    suggest: hints && o.suggestions === "1",
    undo: !done && !check,
    branch: !!done || (!hidden && !task),
    warning: !done && !hidden && o.preset === "learn" && o.warning === "1",
    arrows: !hidden && o.arrows === "1",
    threats: !hidden && o.threats === "1",
  };
}
export function visible(state, i, count) {
  if (state.done) return true;
  if (policy(state).hidden || state.task) return false;
  return (
    state.options.timing !== "reply" ||
    i + 1 < count ||
    state.events[i]?.color !== state.player
  );
}
export function assist(state, kind, text = "") {
  state.help++;
  state.aid.push({
    ply: state.game.history().length,
    fen: state.game.fen(),
    kind,
    text,
  });
}
