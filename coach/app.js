import { Chess } from "chess.js";
import { names, answer, end, explain, mateEvidence } from "./tutor.js";
import { renderBoard, clearBoard } from "./board.js";
import { analyse, cancel } from "./analysis.js";
import { topics, lesson } from "./lessons.js";
import { restore, save, archive, records, missed } from "./store.js";
const $ = (s) => document.querySelector(s),
  input = $("#question");
const label = (id) => $("#" + id).selectedOptions[0].text;
const fields = [
  "mode",
  "topic",
  "level",
  "pace",
  "frequency",
  "pause",
  "help",
  "speech",
  "length",
  "clock",
  "stage",
  "motion",
];
const color = (c) => (c === "w" ? "Weiß" : "Schwarz");
let state,
  original,
  view,
  analysis,
  lines = [];
const mode = $("#mode"),
  topic = $("#topic");
mode.onchange = () => {
  topic.replaceChildren(
    ...topics(mode.value).map(([id, title]) => new Option(title, id)),
  );
};
function setup() {
  cancel();
  record?.abort();
  synth?.cancel();
  reading = false;
  state = original = null;
  $("#session").hidden = $("#reset").hidden = true;
  $("#setup").hidden = false;
  $("#level").value = "1";
  mode.onchange();
  $("#resume").hidden = !restore();
  $("#retry").hidden = !missed();
  $("#history").replaceChildren(
    ...records().map((item) => {
      const el = document.createElement("li");
      el.textContent = item;
      return el;
    }),
  );
  mode.focus();
}
const synth = window.speechSynthesis,
  Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let reading = false,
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
function start(saved) {
  const options = Object.fromEntries(
    fields.map((id) => [id, $("#" + id).value]),
  );
  const player =
    $("#side").value === "random"
      ? Math.random() < 0.5
        ? "w"
        : "b"
      : $("#side").value;
  const task = lesson(options, player);
  state = saved || {
    options,
    player,
    task,
    game: new Chess(task?.fen),
    help: 0,
    errors: 0,
    elapsed: 0,
  };
  original = null;
  for (const id of fields) {
    $("#" + id).value = state.options[id];
    if (id === "mode") mode.onchange();
  }
  $("#setup").hidden = true;
  $("#session").hidden = $("#reset").hidden = false;
  reading = !!synth && state.options.speech === "1";
  $("#sound").setAttribute("aria-pressed", reading);
  $("#session").classList.toggle("animate", state.options.motion === "1");
  $("#review").textContent = "";
  comment(
    state.task?.title || "Dein Plan",
    state.task?.whyStart ||
      "Prüfe vor jedem Zug: Was greift die andere Seite an?",
  );
  advance();
  focusBoard();
}
$("#start").onclick = () => start();
$("#reset").onclick = setup;
$("#resume").onclick = () => start(restore());
$("#retry").onclick = () => start(missed());
setInterval(() => {
  if (state && !state.done && !original && !document.hidden && view == null) {
    state.elapsed++;
    if (state.options.clock === "1")
      $("#elapsed").textContent = state.elapsed + " s";
  }
}, 1000);
function focusBoard() {
  $("#summary").focus({ preventScroll: true });
  $("#summary").scrollIntoView({ block: "start" });
}
function training() {
  return !!state.task && !state.done;
}
function draw() {
  const { game, player, options: o, task, done } = state;
  const moves = game.history({ verbose: true });
  const last = moves[(view ?? moves.length) - 1];
  const current =
    view == null
      ? game
      : new Chess(last?.after || moves[0]?.before || game.fen());
  const mine = current.turn() === player;
  const looking = view != null;
  const locked =
    looking ||
    done ||
    !mine ||
    task?.choices ||
    ((!!task || o.mode === "guided") && !analysis);
  $("#session").dataset.player = player;
  $("#summary").textContent =
    (original
      ? "Übungszweig"
      : looking
        ? "Rückblick"
        : task
          ? ["Beispiel", "Üben", "Weiter üben", "Selbst versuchen"][o.stage] +
            " · " +
            task.difficulty
          : label("mode")) +
    " · " +
    color(player) +
    " · " +
    label("level");
  $("#goal").textContent =
    task?.goal ||
    (o.mode === "guided"
      ? "Achte auf " + label("topic") + "."
      : "Bringe deinen König in Sicherheit.");
  $("#last").textContent = last
    ? names[last.piece] + " " + last.from + " → " + last.to
    : color(player === "w" ? "b" : "w");
  $("#status").textContent = looking
    ? color(current.turn()) + " zieht"
    : done
      ? "Beendet"
      : task?.choices
        ? "Wähle unten"
        : end(game) ||
          (!mine
            ? "Clue denkt …"
            : game.inCheck()
              ? "Schach!"
              : "Du bist am Zug");
  if (!looking && !done && mine && locked && !task?.choices)
    $("#status").textContent = "Clue prüft …";
  $("#undo").disabled =
    looking ||
    done ||
    !moves.slice(state.base || 0).some((m) => m.color === player);
  $("#tip").disabled =
    looking ||
    done ||
    !mine ||
    o.help === "off" ||
    hintIndex >= 4 ||
    (!!task && o.stage === "3");
  $("#example").hidden =
    !task || o.stage !== "0" || $("#tip").disabled || !analysis;
  $("#danger").disabled = looking || done || !mine;
  $("#why").disabled =
    looking || !moves.slice(state.base || 0).some((m) => m.color === player);
  $("#next").hidden = !done || !task || !!original;
  $("#continue").hidden = !(done && task && !game.isGameOver() && !original);
  $("#finish").hidden = !!original || !!done || looking;
  $("#branch").textContent = original
    ? "Zurück zur Partie"
    : "Diesen Moment üben";
  $("#branch").disabled =
    !original && (current.isGameOver() || (!!task && !done));
  $("#live").disabled = !looking && (!!analysis || done);
  $("#back").disabled = !(view ?? moves.length);
  $("#timeline").replaceChildren(
    ...moves.map((m, i) => {
      const li = document.createElement("li"),
        b = document.createElement("button");
      b.textContent =
        i +
        1 +
        " · " +
        (m.color === player ? "Du" : "Clue") +
        " · " +
        m.san +
        " · " +
        (training() ? "Erklärung nach der Aufgabe" : cachedExplanation(m, i));
      b.onclick = () => inspect(i + 1);
      li.append(b);
      return li;
    }),
  );
  renderBoard({ game: current, player, last, locked, play, lines });
}
function cachedExplanation(m, i) {
  const cache = (state.explanations ??= []);
  if (cache[i]?.after !== m.after || cache[i]?.from !== m.from)
    cache[i] = { after: m.after, from: m.from, text: explain(m) };
  return cache[i].text;
}
function inspect(index) {
  cancel();
  clearBoard();
  view = index;
  lines = [];
  $("#hint").hidden = $("#reply").hidden = true;
  $("#choices").replaceChildren();
  draw();
  focusBoard();
}
$("#back").onclick = () => inspect((view ?? state.game.history().length) - 1);
$("#live").onclick = () => {
  advance(false);
  focusBoard();
};
function advance(resetHints = true) {
  cancel();
  clearBoard();
  lines = [];
  analysis = null;
  view = null;

  $("#engine").textContent = $("#elapsed").textContent = "";
  $("#hint").hidden = $("#reply").hidden = true;
  if (resetHints) hintIndex = 0;
  $("#choices").replaceChildren();
  const { game, task, player, options: o } = state;
  if (!original && !state.done) save(state);
  if (state.done) return draw();
  if (!task?.choices && game.isGameOver())
    return finish(!game.isDraw() && game.turn() !== player, end(game));
  draw();
  const mine = game.turn() === player;

  analyse(
    state,
    (result) => {
      analysis = result;
      if (!analysis.moves.length) {
        $("#engine").textContent =
          "Keine geprüfte Fortsetzung. Bitte neu starten.";
        return;
      }
      if (!mine) return play(analysis.moves[0]);
      if (task?.choices)
        for (const [key, text] of Object.entries(task.choices)) {
          const b = document.createElement("button");
          b.textContent = text;
          b.onclick = () => play(key);
          $("#choices").append(b);
        }
      draw();
    },
    (text) => ($("#engine").textContent = text),
  );
}
function play(move) {
  const { game, player, task, options: o } = state;
  const mine = game.turn() === player;
  const code =
    typeof move === "string"
      ? move
      : move.from + move.to + (move.promotion || "");
  if (task && mine && !analysis.moves.includes(code)) {
    state.errors++;
    state.miss = task.title;
    save(state);
    const feedback =
      o.stage === "3" || o.help === "off"
        ? "Das Ziel ist noch nicht erreicht. Versuche es erneut."
        : task.instead;
    comment("Noch ein Versuch", feedback);
    reply(feedback);
    draw();
    return;
  }
  if (task?.choices) return finish(true, task.choices[code] + ". " + task.why);
  const m = game.move(move);
  if (mine) {
    if (analysis?.opportunity && analysis.moves.includes(code))
      state.idea = "Gefunden · " + analysis.opportunity + " (" + m.san + ")";
    else if (m.isKingsideCastle() || m.isQueensideCastle())
      state.idea = "Du hast rochiert.";
    else if (m.promotion) state.idea = "Du hast einen Bauern umgewandelt.";
    if (
      !game.isGameOver() &&
      analysis?.opportunity &&
      !analysis.moves.includes(code)
    ) {
      state.miss = analysis.opportunity;
      state.moment = m.before;
      state.motif = analysis.motif;
    }
    comment(
      "Dein Zug · " + m.san,
      task ? "Spiele die Aufgabe zu Ende." : explain(m),
    );
  } else
    $("#caption").textContent = "Clue · " + m.san + " · Dein letzter Gedanke";
  if (task) {
    if (mine && analysis.complete.includes(code))
      return finish(true, task.why + " " + explain(m));
    if (game.isGameOver()) return finish(false, end(game));
  }
  if (
    !task &&
    +o.length &&
    game.history({ verbose: true }).filter((m) => m.color === player).length >=
      +o.length &&
    !game.isGameOver()
  )
    return finish(false, "Übungszeit geschafft.");
  advance();
}
$("#undo").onclick = () => {
  const { game, player } = state;
  do {
    game.undo();
  } while (game.turn() !== player && game.history().length);
  state.help++;
  state.idea = null;
  state.miss = null;
  state.moment = null;
  comment("Zurückgenommen", "Probiere einen anderen Zug.");
  advance();
};
function reply(text) {
  $("#reply").hidden = false;
  $("#reply").textContent = text;
  speak(text);
}
function showHint(example = false) {
  if ($("#tip").disabled) return reply("Hinweise sind gerade aus.");
  const { task, game } = state;
  if (!analysis) return reply("Ich prüfe die Stellung noch.");
  const code = analysis.moves[0],
    a = code.slice(0, 2),
    b = code.slice(2, 4);
  const steps = task?.choices
    ? [...task.hints, task.choices[code]]
    : [
        task?.hints[0] || "Prüfe Schachgebote, Schlagen und Drohungen.",
        (task?.hints[1] || "Prüfe diese Figur") +
          ": " +
          names[game.get(a).type] +
          " auf " +
          a +
          ".",
        "Prüfe das Feld " + b + ".",
        a + " → " + b + (code[4] ? " · " + names[code[4]] : ""),
      ];
  if (hintIndex === 3 && example !== true && !confirm("Lösung zeigen?")) return;
  const text = "Hinweis " + (hintIndex + 1) + " von 4 · " + steps[hintIndex++];
  state.help++;
  $("#hint").hidden = false;
  $("#hint").textContent = text;
  $("#reply").hidden = true;
  if (!task?.choices && hintIndex === 4) lines = [[a, b, "solution"]];
  if (!original && !state.done) save(state);
  speak(text);
  draw();
}
$("#example").onclick = () => {
  hintIndex = 3;
  showHint(true);
};
$("#tip").onclick = showHint;
function ask(q) {
  const { task, game, player } = state;
  if (view != null) return reply("Kehre zur aktuellen Stellung zurück.");
  if (training() && /mein zug/i.test(q))
    return reply("Die Erklärung kommt nach der Aufgabe.");
  if (/mein zug/i.test(q))
    return reply(answer(game, "mein zug", null, true, player));
  if (task && !state.done && state.options.stage === "3")
    return reply("Hier übst du selbstständig. Hinweise bleiben aus.");
  if (task && !state.done && state.options.help === "off")
    return reply("Hinweise sind ausgeschaltet.");
  if (task && !state.done)
    return /tipp|hinweis|lösung|best/i.test(q)
      ? showHint()
      : reply("Versuche es selbst oder nutze den Tipp.");
  if (game.turn() !== player) return reply("Bitte warte auf deinen Zug.");
  if (/tipp|hinweis|lösung/i.test(q)) return showHint();
  if (!state.done && state.options.help === "off")
    return reply("Hinweise sind ausgeschaltet.");
  const text = answer(game, q, null, true, player);
  if (text === null) return showHint();
  if (!original && !state.done) {
    state.help++;
    save(state);
  }
  const enemy = player === "w" ? "b" : "w";
  const target =
    q.match(/[a-h][1-8]/i)?.[0]?.toLowerCase() ||
    game
      .board()
      .flat()
      .find((p) => p?.color === player && game.isAttacked(p.square, enemy))
      ?.square;
  lines = target
    ? [enemy, player].flatMap((c) =>
        game
          .attackers(target, c)
          .map((s) => [s, target, c === enemy ? "threat" : "defense"]),
      )
    : [];
  draw();
  reply(text);
}
$("#danger").onclick = () => ask("Was droht?");
$("#why").onclick = () => ask("Mein Zug");
$(".compose form").onsubmit = (e) => {
  e.preventDefault();
  ask(input.value);
  input.value = "";
};
function finish(success, message) {
  cancel();
  state.done = true;
  lines = [];
  clearBoard();
  $("#choices").replaceChildren();
  $("#hint").hidden = true;
  const { task, game, help, errors, options: o, miss, idea } = state;
  const verdict = success ? (task ? "Gelöst!" : "Gewonnen!") : "Beendet";
  const assistance =
    help || errors ? "Mit Hilfe oder Wiederholung" : "Ohne Hilfe";
  const next =
    task && o.stage !== "3"
      ? task.title +
        " · " +
        ["Üben", "Weiter üben", "Selbst versuchen"][o.stage]
      : miss || "Matt in einem Zug";
  const proof = mateEvidence(game);
  lines = proof.lines;
  const text = verdict + " " + message + " " + proof.text;
  comment(assistance, text);
  $("#review").textContent = [
    "Gelungen · " +
      (success
        ? task?.why || "Du hast mattgesetzt."
        : idea || "Noch keine sichere Beobachtung."),
    "Verpasst · " + (miss || "Keine belegte Chance."),
    "Als Nächstes · " + next,
    "Hilfen: " + help + " · Fehlversuche: " + errors,
  ].join("\n");
  if (!original)
    archive(
      state,
      [
        new Date().toLocaleDateString("de"),
        task?.title || label("mode"),
        verdict,
        assistance,
        next,
      ].join(" · "),
    );
  draw();
}
$("#finish").onclick = () => finish(false, end(state.game));
$("#next").onclick = () => {
  $("#stage").value = String((+state.options.stage + 1) % 4);
  $("#side").value = state.player;
  start();
};
$("#continue").onclick = () => {
  state.task = null;
  state.practice = null;
  state.options.mode = "free";
  state.options.topic = "mixed";
  mode.value = "free";
  mode.onchange();
  state.done = false;
  state.help++;
  state.errors = 0;
  state.miss = null;
  $("#review").textContent = "";
  comment("Freie Partie", "Spiele aus dieser Stellung weiter.");
  advance();
};
$("#branch").onclick = () => {
  if (original) {
    state = original;
    original = null;
    $("#review").textContent = state.summaryText;
    comment("Zurück", state.previous);
    advance();
    focusBoard();
    return;
  }
  const { game, options } = state;
  const moves = game.history({ verbose: true });
  const copy = new Chess(moves[0]?.before || game.fen());
  for (const m of moves.slice(0, view ?? moves.length)) copy.move(m);
  original = state;
  original.summaryText = $("#review").textContent;
  original.previous = $("#comment").textContent;
  if (!original.done) {
    original.help++;
    save(original);
  }
  state = {
    game: copy,
    player: copy.turn(),
    options: { ...options, mode: "free", topic: "mixed", length: "0" },
    help: 0,
    errors: 0,
    elapsed: 0,
    base: copy.history().length,
  };
  $("#review").textContent = "";
  comment("Übungszweig", "Teste andere Züge. Deine Partie bleibt erhalten.");
  advance();
  focusBoard();
};
$("#export").onclick = () => {
  const a = document.createElement("a");
  const game = state.game;
  game.setHeader(
    "Result",
    game.isCheckmate()
      ? game.turn() === "w"
        ? "0-1"
        : "1-0"
      : game.isDraw()
        ? "1/2-1/2"
        : "*",
  );
  a.href = URL.createObjectURL(
    new Blob([state.game.pgn()], { type: "application/x-chess-pgn" }),
  );
  a.download = "ChessClue.pgn";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("#sound").disabled = !synth;
$("#sound").onclick = () => {
  reading = !reading;
  $("#sound").setAttribute("aria-pressed", reading);
  state.options.speech = reading ? "1" : "0";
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
setup();
