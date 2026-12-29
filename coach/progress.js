// The ten-move option is a minimum. The explicit twenty-move session is timed by moves.
export function gameProgress(length, played, terminal = false) {
  const minimum = length === "10";
  const reached = +length > 0 && played >= +length;
  return {
    minimum,
    pause: minimum && !reached && !terminal,
    ready: terminal || reached,
    autoFinish: !terminal && reached && !minimum,
    text: !+length
      ? ""
      : minimum && reached
        ? played + " eigene Züge · Weiterspielen oder auswerten"
        : "Eigene Züge für den Bericht: " + played + " / " + length,
  };
}
