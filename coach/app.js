import { drills } from "./drills.js";
import { Chess, SQUARES } from "chess.js";
import { names, answer, end, explain } from "./tutor.js";
import { suggest } from "./engine.js";
const $ = (s) => document.querySelector(s);
const game = new Chess(),
  board = $("#board"),
  input = $("input");
const synth = window.speechSynthesis,
  Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let selected,
  last,
  best,
  worker,
  timer,
  reading = false,
  record;
function speak(text) {
  if (!reading || $("#coach").hidden) return;
  const speech = new SpeechSynthesisUtterance(
    text.replaceAll("→", " nach ").replace(/([a-h])([1-8])/g, "$1 $2"),
  );
  speech.lang = "de-DE";
  speech.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      $("#voice").textContent =
        "Vorlesen ist auf diesem Gerät nicht verfügbar.";
  };
  synth.speak(speech);
}
let hintIndex = 0;
function comment(title, text) {
  if (reading) synth.cancel();
  $("#caption").textContent = title;
  $("#comment").textContent = text;
  $("#reply").hidden = true;
  speak(title + ". " + text);
}
let cursor = "e2";
function draw() {
  const focused = document.activeElement.dataset.square;
  const legal = selected ? game.moves({ square: selected, verbose: true }) : [];
  board.replaceChildren();
  SQUARES.forEach((s, i) => {
    const p = game.get(s),
      button = document.createElement("button");
    const target = legal.some((m) => m.to === s);
    button.dataset.square = s;
    button.tabIndex = s === cursor ? 0 : -1;
    button.setAttribute("aria-pressed", String(selected === s));
    button.onfocus = () => {
      const previous = board.querySelector('[tabindex="0"]');
      if (previous) previous.tabIndex = -1;
      cursor = s;
      button.tabIndex = 0;
    };
    button.onkeydown = (event) => {
      const delta = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[
        event.key
      ];
      if (!delta) return;
      event.preventDefault();
      if ((delta === -1 && i % 8 === 0) || (delta === 1 && i % 8 === 7)) return;
      board.children[i + delta]?.focus();
    };
    button.className = [
      (i + (i >> 3)) % 2 ? "dark" : "",
      last && [last.from, last.to].includes(s) ? "moved" : "",
      selected === s ? "chosen" : "",
      target ? "target" : "",
      p?.type === "k" && p.color === game.turn() && game.inCheck()
        ? "check"
        : "",
    ].join(" ");
    button.setAttribute(
      "aria-label",
      s +
        (p
          ? " " + (p.color === "w" ? "Weiß " : "Schwarz ") + names[p.type]
          : "") +
        (target ? " Zielfeld" : ""),
    );
    button.innerHTML =
      (i % 8 === 0 ? "<em>" + s[1] + "</em>" : "") +
      (i >= 56 ? "<b>" + s[0] + "</b>" : "");
    if (p) {
      const piece = document.createElement("piece");
      piece.className =
        ["pawn", "rook", "knight", "bishop", "queen", "king"][
          "prnbqk".indexOf(p.type)
        ] +
        " " +
        (p.color === "w" ? "white" : "black");
      button.append(piece);
    }
    button.onclick = () => {
      if (game.isGameOver() || game.turn() !== "w") return;
      if (target) {
        const move = { from: selected, to: s };
        if (legal.some((m) => m.to === s && m.promotion)) {
          const dialog = $("#promotion");
          dialog.returnValue = "";
          dialog.onclose = () => {
            if (dialog.returnValue)
              play({ ...move, promotion: dialog.returnValue });
          };
          dialog.showModal();
        } else play(move);
      } else {
        selected = p?.color === "w" && selected !== s ? s : null;
        draw();
      }
    };
    board.append(button);
    if (s === focused) button.focus({ preventScroll: true });
  });
  $("#last").textContent = last
    ? names[last.piece] + " " + last.from + " → " + last.to
    : "Schwarz";
  $("#status").textContent =
    end(game) ||
    (game.turn() === "b"
      ? "Clue denkt …"
      : game.inCheck()
        ? "Schach!"
        : selected
          ? "Ziel für " + selected
          : "Du bist am Zug");
  $("#undo").disabled = !last;
}
function analyse() {
  worker?.terminate();
  clearTimeout(timer);
  best = null;
  if (game.isGameOver() || pending()) return;
  const fen = game.fen();
  const depth = game.turn() === "b" ? Number(level.value) : 3;
  function finish(move) {
    if (game.fen() !== fen) return;
    best = move;
    if (game.turn() === "b") timer = setTimeout(() => play(move), 1500);
    else if (help.value === "auto") showHint();
  }
  try {
    worker = new Worker(new URL("./worker.js", import.meta.url), {
      type: "module",
    });
    worker.onmessage = (e) => finish(e.data);
    worker.onerror = () => finish(suggest(fen, depth));
    worker.postMessage({ fen, depth });
  } catch {
    finish(suggest(fen, depth));
  }
}
function showHint() {
  if (help.value === "off" || game.turn() !== "w" || end(game)) return;
  let steps;
  if (pending()) {
    steps = [
      ...task.hints,
      "Lösung: " + task.move.slice(0, 2) + " → " + task.move.slice(2),
    ];
  } else {
    if (!best) return reply("Ich berechne den Tipp noch.");
    const move = new Chess(game.fen()).move(best);
    steps = [
      "Prüfe die Züge der Figur auf " + move.from + ".",
      answer(game, "Tipp", best),
    ];
  }
  $("#reply").hidden = true;
  hint.hidden = false;
  hint.textContent =
    "Hinweis " +
    (hintIndex + 1) +
    " von " +
    steps.length +
    " · " +
    steps[hintIndex];
  speak(hint.textContent);
  hintIndex = Math.min(steps.length - 1, hintIndex + 1);
  $("#tip").disabled = hint.textContent.endsWith(steps.at(-1));
}
function refreshHint() {
  hintIndex = 0;
  hint.hidden = true;
  $("#tip").hidden = help.value === "off";
  $("#tip").disabled = game.turn() === "b" || game.isGameOver();
  if (help.value === "auto" && (pending() || best) && game.turn() === "w")
    showHint();
}
function play(move) {
  selected = null;
  const challenge = pending();
  if (challenge && move.from + move.to !== task.move) {
    draw();
    comment(
      "Noch ein Versuch · " + move.from + " → " + move.to,
      "Dieser Zug löst die Aufgabe noch nicht. " + task.goal,
    );
    if (help.value === "auto" && !$("#tip").disabled) showHint();
    return;
  }
  last = game.move(move);
  best = null;
  draw();
  comment(
    (last.color === "w" ? "Du" : "Clue") +
      " · " +
      names[last.piece] +
      " " +
      last.from +
      " → " +
      last.to,
    challenge ? "Gelöst! " + task.why : end(game) || explain(last),
  );
  $("#next").hidden = !task;
  refreshHint();
  analyse();
}
function reply(text) {
  $("#reply").hidden = false;
  $("#reply").textContent = text;
  speak(text);
}
function ask(q) {
  if (!q.trim()) return;
  if (/tipp|hinweis|lösung/i.test(q)) {
    if (help.value === "off")
      return reply("Aktiviere Hinweise oben, um einen Tipp zu erhalten.");
    return showHint();
  }
  if (game.turn() === "b" && !end(game))
    return reply("Ich überlege noch. Frag mich nach meinem Zug noch einmal.");
  const text = answer(game, q, best, true);
  if (text === null) return ask("Tipp");
  reply(text);
}
$(".compose form").onsubmit = (e) => {
  e.preventDefault();
  ask(input.value);
  input.value = "";
};
$("#chips").onclick = (e) => {
  if (e.target.matches("button")) ask(e.target.textContent);
};
$("#undo").onclick = () => {
  synth?.cancel();
  game.undo();
  if (game.turn() === "b") game.undo();
  last = game.history({ verbose: true }).at(-1);
  selected = best = null;
  draw();
  if (!last) welcome();
  else comment("Zurückgenommen", "Probiere einen anderen Zug.");
  refreshHint();
  analyse();
};
function welcome() {
  $("#next").hidden = !task;
  if (task)
    comment(
      "Aufgabe " +
        (index + 1) +
        " von " +
        drills[topic.value].length +
        " · Weiß zieht",
      task.goal,
    );
  else
    comment(
      "Du spielst Weiß",
      "Wähle einen Bauern oder Springer und tippe auf ein markiertes Feld. Ich kommentiere jeden Zug.",
    );
}
function reset() {
  record?.abort();
  synth?.cancel();
  task = drills[topic.value]?.[index];
  if (task) game.load(task.fen);
  else game.reset();
  last = selected = best = null;
  input.value = "";
  $("#reset").textContent = task ? "↻ Wiederholen" : "↻ Neue Partie";
  welcome();
  draw();
  refreshHint();
  analyse();
}
const topic = $("#topic"),
  level = $("#level"),
  help = $("#help"),
  hint = $("#hint");
let task,
  index = 0,
  mode = topic.value;
function pending() {
  return task && !last;
}
function canReset() {
  return !last || end(game) || confirm("Aktuelle Partie beenden?");
}
topic.onchange = () => {
  if (!canReset()) {
    topic.value = mode;
    return;
  }
  mode = topic.value;
  index = 0;
  reset();
};
level.onchange = () => {
  if (game.turn() === "b") analyse();
};
help.onchange = refreshHint;
$("#next").onclick = () => {
  index = (index + 1) % drills[topic.value].length;
  reset();
};
$("#reset").onclick = () => {
  if (canReset()) reset();
};
$("#sound").disabled = !synth;
$("#sound").onclick = () => {
  reading = !reading;
  $("#sound").setAttribute("aria-pressed", reading);
  if (reading) speak($("#comment").textContent);
  else synth.cancel();
};
const mic = $("#mic"),
  voice = $("#voice");
if (!Recognition) {
  mic.disabled = true;
  voice.textContent = "Dieser Browser unterstützt kein Diktat.";
}
mic.onclick = () => {
  if (record) {
    record.stop();
    return;
  }
  if (
    !confirm(
      "Frage diktieren? Dein Browser kann Audio an seinen Spracherkennungsdienst senden.",
    )
  )
    return;
  synth?.cancel();
  try {
    record = new Recognition();
    record.lang = "de-DE";
    record.onresult = (e) => {
      input.value = e.results[0][0].transcript;
      input.focus();
      voice.textContent = "Text prüfen und senden.";
    };
    record.onend = () => {
      record = null;
      mic.setAttribute("aria-pressed", false);
      if (voice.textContent === "Ich höre zu …")
        voice.textContent = "Keine Sprache erkannt.";
    };
    record.onerror = () =>
      (voice.textContent =
        "Diktat nicht möglich. Prüfe Mikrofonzugriff und Browser.");
    record.start();
    mic.setAttribute("aria-pressed", true);
    voice.textContent = "Ich höre zu …";
  } catch {
    record = null;
    voice.textContent = "Diktat nicht verfügbar.";
  }
};
window.addEventListener("pagehide", () => {
  synth?.cancel();
  record?.abort();
});
reset();
