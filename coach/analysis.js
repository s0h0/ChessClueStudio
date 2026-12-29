import { bookReply, openingChoices } from "./opening.js";
let serial = 0,
  worker,
  watchdog,
  delay;
export function cancel() {
  serial++;
  worker?.terminate();
  clearTimeout(watchdog);
  clearTimeout(delay);
}
export function analyse(state, receive, status) {
  cancel();
  const ticket = serial,
    { game, options: o, task, player } = state,
    fen = game.fen(),
    mine = game.turn() === player;
  let continuations = [];
  const valid = () => serial === ticket && game.fen() === fen;
  function finish(result) {
    if (!valid()) return;
    clearTimeout(watchdog);
    worker?.terminate();
    if (mine) receive({ ...result, continuations });
    else
      delay = setTimeout(
        () => {
          if (valid()) receive(result);
        },
        +o.pace + (game.history().length ? +o.pause : 0),
      );
  }
  function local(message = "") {
    if (!valid()) return;
    worker?.terminate();
    clearTimeout(watchdog);
    status(message || "Clue prüft …");
    function failed() {
      if (valid()) {
        cancel();
        status(
          "Analyse nicht verfügbar. Wähle Neu oder versuche es mit Aktuell erneut.",
        );
      }
    }
    try {
      worker = new Worker(new URL("./worker.js", import.meta.url), {
        type: "module",
      });
      worker.onerror = failed;
      watchdog = setTimeout(failed, 12000);
      worker.onmessage = ({ data }) => {
        if (!valid() || data.ticket !== ticket || data.fen !== fen) return;
        continuations = data.continuations || [];
        if (data.fish) return fish(data.result);
        status(message);
        finish(data.result);
      };
      worker.postMessage({
        ticket,
        fen,
        task,
        player,
        options: o,
        square: mine ? state.events?.at(-2)?.square : null,
        line: openingChoices(o, state.book, fen, game.history().length),
        history: game.history({ verbose: true }).map((m) => m.lan),
        fallback: !!message,
      });
    } catch {
      failed();
    }
  }
  function fish(backup) {
    worker?.terminate();
    clearTimeout(watchdog);
    status("Stockfish lädt …");
    let closed = false;
    function failed() {
      if (closed || !valid()) return;
      closed = true;
      if (backup) {
        status("Stockfish nicht verfügbar · lokale Zugwahl");
        finish(backup);
      } else local("Stockfish nicht verfügbar · lokale Zugwahl");
    }
    try {
      worker = new Worker("../fish/stockfish-19-lite-single.js");
      watchdog = setTimeout(failed, 6500);
      worker.onerror = failed;
      worker.onmessage = ({ data }) => {
        if (!valid() || closed) return;
        if (data === "uciok") {
          for (const cmd of ["setoption name Hash value 8", "isready"])
            worker.postMessage(cmd);
        } else if (data === "readyok") {
          const history = game.history({ verbose: true });
          worker.postMessage(
            "position fen " +
              (history[0]?.before || fen) +
              (history.length
                ? " moves " + history.map((m) => m.lan).join(" ")
                : ""),
          );
          worker.postMessage("go nodes 14000");
        } else if (data.startsWith("bestmove ")) {
          const move = data.split(" ")[1];
          if (!game.moves({ verbose: true }).some((m) => m.lan === move))
            return failed();
          closed = true;
          status("Stockfish 19 · lokal");
          finish(
            task?.kind === "win" && mine && backup
              ? {
                  ...backup,
                  moves: [move, ...backup.moves.filter((m) => m !== move)],
                }
              : { moves: [move] },
          );
        }
      };
      worker.postMessage("uci");
    } catch {
      failed();
    }
  }
  if (state.book) {
    const ply = game.history().length;
    const code = mine
      ? openingChoices(o, state.book, fen, ply)[0]
      : bookReply(o, state.book, fen, ply);
    if (
      !mine &&
      code &&
      game.moves({ verbose: true }).some((m) => m.lan === code)
    )
      return finish({ moves: [code] });
  }
  if (
    !task &&
    ((mine && o.mode === "free") ||
      (!mine && o.level === "3" && o.mode === "free"))
  )
    fish();
  else local();
}
