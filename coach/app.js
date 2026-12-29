import { coachXp, challengeXp } from "../src/learning/coachXp.ts";
import { gameProgress } from "./progress.js";
import { Chess } from "chess.js";
import { names, answer, end, explain, mateEvidence } from "./tutor.js";
import { renderBoard, clearBoard } from "./board.js";
import { analyse, cancel as cancelEngine } from "./analysis.js";
import { topics, lesson, activity, modeFor, pairs, paths } from "./lessons.js";
import {
  policy,
  configure,
  presets,
  presetTitle,
  defaults,
  assist,
  visible,
} from "./policy.js";
import { data, initialize, persist } from "./library.js";
import {
  snapshot,
  hydrate,
  replay,
  version,
  revision,
  practiceItem,
  schedule,
  repeat,
  current,
} from "./evidence.js";
import { dashboard, notify, addItem } from "./dashboard.js";
import { job } from "./jobs.js";
import { severity } from "./consequences.js";
import { selectBook, openingChoices } from "./opening.js";
const $ = (s) => document.querySelector(s),
  input = $("#question");
const label = (id) => $("#" + id).selectedOptions[0]?.text || "";
const fields = [
  "mode",
  "topic",
  "level",
  "pace",
  "frequency",
  "pause",
  "length",
  "clock",
  "stage",
  "motion",
  ...Object.keys(defaults),
];
const color = (c) => (c === "w" ? "Weiß" : "Schwarz");
let state,
  original,
  view,
  analysis,
  lines = [],
  pending,
  serial = 0;
const mode = $("#mode"),
  topic = $("#topic");
const options = () =>
  configure(Object.fromEntries(fields.map((id) => [id, $("#" + id).value])));
function cancel() {
  cancelEngine();
  serial++;
  pending?.cancel();
  pending = null;
  $("#warningBox").close();
}
function slot(s) {
  return s.diagnostic ? "analysisGame" : "active";
}
function save(s) {
  if (!original && !s.done) {
    data[slot(s)] = snapshot(s);
    persist();
  }
}
function sync() {
  const o = options();
  for (const key of Object.keys(presets.learn)) {
    const el = $("#" + key);
    el.disabled =
      (o.preset === "check" && key !== "speech") ||
      (key === "warning" && (o.preset !== "learn" || o.timing === "end"));
    if (el.disabled) el.value = o[key];
  }
  $("#custom").hidden = presetTitle(o) !== "Individuell";
  $("#openingOptions").hidden = mode.value !== "opening";
}
$("#preset").onchange = () => {
  for (const [id, value] of Object.entries(presets[$("#preset").value]))
    $("#" + id).value = value;
  sync();
};
for (const id of Object.keys(presets.learn)) $("#" + id).onchange = sync;
mode.onchange = () => {
  topic.replaceChildren(
    ...topics(mode.value).map(([id, title]) => new Option(title, id)),
  );
  sync();
};
function refreshBooks() {
  const el = $("#book"),
    old = el.value;
  while (el.options.length > 3) el.remove(3);
  for (const b of data.books) el.add(new Option(b.name, b.id));
  el.value =
    data.books.some((b) => b.id === old) ||
    ["auto", "open", "queenPawn"].includes(old)
      ? old
      : "auto";
  el.onchange();
}
$("#book").onchange = () => {
  const start = $("#startAt"),
    old = start.value;
  start.replaceChildren(
    new Option("Anfang", "root"),
    new Option("Lektionsstellung", "lesson"),
  );
  const imported = data.books.find((b) => b.id === $("#book").value);
  imported?.roots
    .slice(1)
    .forEach((fen, i) =>
      start.add(new Option("PGN · Stellung " + (i + 2), fen)),
    );
  if ([...start.options].some((o) => o.value === old)) start.value = old;
};
function setup() {
  cancel();
  record?.abort();
  synth?.cancel();
  reading = false;
  state = original = null;
  input.value = "";
  $("#session").hidden = $("#reset").hidden = true;
  $("#profiles").hidden = $("#setup").hidden = false;
  $("#paused").hidden = true;
  $("#level").value = "1";
  mode.onchange();
  $("#slot").hidden = location.hash === "#analyse" || !data.active;
  $("#resume").hidden = !data.active || !current(data.active);
  $("#resumeAnalysis").hidden =
    !data.analysisGame || !current(data.analysisGame);
  dash.render();
  $(location.hash === "#analyse" ? "h1" : "#start").focus();
}
function fresh(options, player, game, task = null) {
  return {
    id: crypto.randomUUID(),
    started: Date.now(),
    options,
    player,
    game,
    task,
    aid: [],
    events: [],
    help: 0,
    errors: 0,
    elapsed: 0,
  };
}
function exercise(kind, stage, item, overrides = {}) {
  const player = item?.fen.split(" ")[1] || state?.player || "w";
  const o = configure({
    ...options(),
    mode: modeFor(kind),
    topic: kind,
    stage,
    opening: "lesson",
    level: "1",
    ...overrides,
  });
  const task = activity(kind, player, stage);
  if (item) task.fen = item.fen;
  start({ ...fresh(o, player, new Chess(task.fen), task), itemId: item?.id });
}
function inspectReport(root, moves = []) {
  const game = replay(root, moves);
  const o = configure({
    ...options(),
    ...defaults,
    mode: "free",
    topic: "mixed",
    length: "0",
  });
  start(fresh(o, game.turn(), game), { library: true });
}
const dash = dashboard({
  setup,
  exercise,
  inspect: inspectReport,
  refreshBooks,
});
const synth = window.speechSynthesis,
  Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let reading = false,
  record;
function speak(text) {
  if (!reading || $("#coach").hidden || (state && policy(state).hidden)) return;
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
function start(saved, branch = null) {
  cancel();
  const o = options();
  const player =
    $("#side").value === "random"
      ? Math.random() < 0.5
        ? "w"
        : "b"
      : $("#side").value;
  if (saved) state = saved;
  else if (o.mode === "opening" && o.opening !== "lesson") {
    const book = selectBook(o, data.books);
    const root =
      o.startAt === "lesson"
        ? lesson(o, player).fen
        : o.startAt === "root"
          ? book.roots[0]
          : o.startAt;
    state = { ...fresh(o, player, new Chess(root)), target: o.topic, book };
  } else {
    const task = lesson(o, player);
    state = fresh(o, player, new Chess(task?.fen), task);
    if (!task && o.mode === "guided" && o.topic !== "mixed")
      state.target = o.topic;
  }
  original = branch;
  if (state.options.mode === "opening" && !state.task)
    state.book = selectBook(state.options, data.books);
  for (const id of fields) {
    $("#" + id).value = state.options[id];
    if (id === "mode") mode.onchange();
    if (id === "book") $("#book").onchange();
  }
  sync();
  $("#profiles").hidden = $("#setup").hidden = true;
  $("#session").hidden = $("#reset").hidden = false;
  reading = !!synth && state.options.speech === "1";
  $("#sound").disabled = !synth || state.options.speech === "0";
  $("#session").classList.toggle("animate", state.options.motion === "1");
  $("#openResult").hidden = true;
  $("#review").textContent = "";
  const history = state.game.history({ verbose: true });
  if (!state.events.length)
    state.events = history.map((m, i) => eventFor(m, i));
  comment(state.task?.title || "Dein Plan", goal());
  advance();
  focusBoard();
}
function goal() {
  if (state.task) return state.task.goal;
  if (state.target)
    return (
      "Ziel im Spiel · " +
      activity(state.target, state.player).title +
      ". Chancen hängen von den Zügen ab."
    );
  return state.options.mode === "guided"
    ? "Achte auf Angriffe und sichere deine Figuren."
    : "Bringe deinen König in Sicherheit.";
}
$("#start").onclick = () => {
  if (
    !data.active ||
    confirm("Das neue Training ersetzt deine gespeicherte Partie. Starten?")
  )
    start();
};
$("#diagnostic").onclick = () => {
  const o = configure({
    ...options(),
    ...defaults,
    mode: "guided",
    topic: "mixed",
    level: "1",
    length: "10",
  });
  start({ ...fresh(o, "w", new Chess()), diagnostic: true });
};
function showReports(event) {
  if (state) setup();
  const heading =
    event?.currentTarget === $("#openResult")
      ? $("#gameHeading")
      : $("#reportHeading");
  heading.closest("details").open = true;
  heading.focus();
  heading.scrollIntoView({ block: "start" });
}
$("#showReports").onclick = $("#openResult").onclick = showReports;
$("#reset").onclick = setup;
$("#resume").onclick = () => resume(data.active, false);
$("#resumeAnalysis").onclick = () => resume(data.analysisGame, true);
function resume(saved, diagnostic) {
  try {
    if (!saved || !current(saved)) throw Error();
    start({ ...hydrate(saved), diagnostic });
  } catch {
    notify(
      "Die frühere Stellung lässt sich nicht sicher fortsetzen. Die gespeicherten Daten bleiben erhalten.",
    );
  }
}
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
function progressFor(s) {
  return gameProgress(
    s.options.length,
    s.events.filter((m) => m.color === s.player).length,
    s.game.isGameOver(),
  );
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
    pending ||
    looking ||
    done ||
    !mine ||
    task?.choices ||
    ((!!task || o.mode === "guided" || o.mode === "opening") && !analysis);
  const rules = policy(state);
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
    label("level") +
    " · " +
    presetTitle(o) +
    (state.book ? " · " + state.book.name + " · " + label("opening") : "");
  const progress = progressFor(state);
  $("#goal").textContent =
    goal() +
    (!task && progress.text && !original && !done ? " · " + progress.text : "");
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
    !rules.undo ||
    looking ||
    done ||
    !moves.slice(state.base || 0).some((m) => m.color === player);
  $("#tip").disabled =
    !rules.hints ||
    (!rules.suggest && hintIndex >= 1) ||
    looking ||
    done ||
    !mine ||
    o.help === "off" ||
    hintIndex >= 4 ||
    (!!task && o.stage === "3");
  $("#example").hidden =
    !rules.suggest ||
    !task ||
    o.stage !== "0" ||
    $("#tip").disabled ||
    !analysis;
  $("#danger").disabled = looking || done || !mine;
  $("#why").disabled =
    looking || !moves.slice(state.base || 0).some((m) => m.color === player);
  $("#handoff").hidden = !task || !done || !!original;
  $("#pair").hidden = !task || !done || !pairs[task?.kind] || !!original;
  $("#transfer").hidden =
    !task || !done || !state.success || !state.itemId || !!original;
  $("#mark").hidden =
    (!!original && !original.library && !original.done) ||
    (!done && (rules.hidden || !!task));
  $("#next").hidden = !done || !task || !!original;
  $("#continue").hidden = !(done && task && !game.isGameOver() && !original);
  $("#finish").hidden = !!original || !!done || looking;
  $("#finish").disabled = !!pending;
  $("#finish").textContent =
    task || !progress.minimum
      ? "Abschließen"
      : progress.pause
        ? "Partie pausieren"
        : "Abschließen & auswerten";
  $("#finish").classList.toggle(
    "ready",
    !task && progress.minimum && progress.ready,
  );
  $("#branch").textContent = original
    ? "Zurück zur Partie"
    : "Diesen Moment üben";
  $("#branch").disabled = !original && (current.isGameOver() || !rules.branch);
  $("#live").disabled = !looking && (!!analysis || done);
  $("#back").disabled = !(view ?? moves.length);
  if (original?.library) $("#branch").textContent = "Zur Übersicht";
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
        (visible(state, i, moves.length)
          ? state.events[i]?.text || explain(m)
          : "Erklärung folgt");
      b.onclick = () => inspect(i + 1);
      li.append(b);
      return li;
    }),
  );
  renderBoard({
    game: current,
    player,
    last,
    locked,
    play: propose,
    lines: rules.hidden
      ? []
      : lines.filter((l) =>
          l[2] === "solution" ? rules.arrows : rules.threats,
        ),
  });
}
function inspect(index) {
  cancel();
  clearBoard();
  view = index;
  const event = state.events[index - 1];
  if (event && visible(state, index - 1, state.events.length))
    comment("Zug " + index + " · " + event.move, event.text);
  else comment("Rückblick", "Stellung nach " + index + " Halbzügen.");
  lines = [];
  $("#hint").hidden = $("#reply").hidden = true;
  $("#choices").replaceChildren();
  draw();
  focusBoard();
}
$("#back").onclick = () => inspect((view ?? state.game.history().length) - 1);
$("#live").onclick = () => {
  comment("Aktuell", goal());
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
    (text) =>
      ($("#engine").textContent =
        policy(state).hidden && !text.includes("nicht verfügbar") ? "" : text),
  );
}
function eventFor(m, ply, danger) {
  let text = explain(m);
  if (state.options.detail === "short") text = text.split(/(?<=[.!])\s/)[0];
  const choices = openingChoices(state.options, state.book, m.before, ply);
  if (choices.length) {
    const inBook = choices.includes(m.lan);
    if (m.color === state.player)
      text =
        (inBook
          ? "Wie im Repertoire. "
          : "Das weicht von deinem Repertoire ab. ") + text;
    else if (!inBook) text = "Kuratierte Abweichung. " + text;
  }
  if (danger) text += " Schachproblem: " + danger.text;
  return {
    ply,
    before: m.before,
    after: m.after,
    color: m.color,
    move: m.lan,
    text,
    version,
  };
}
async function propose(move) {
  if (pending || view != null || state.done) return;
  const code = move.from + move.to + (move.promotion || "");
  const rules = policy(state);
  if (!rules.warning && !state.book) return play(move);
  const token = serial;
  const row = snapshot(state);
  pending = job(
    "protect",
    { root: row.root, moves: row.moves, code },
    severity.deadline,
  );
  draw();
  let danger;
  try {
    danger = await pending.promise;
  } catch {
    /* Unknown is never a warning. */
  }
  if (token !== serial) return;
  pending = null;
  if (!danger || !rules.warning) return play(move, danger);
  assist(state, "warning", "Vor " + code + " gewarnt");
  save(state);
  const dialog = $("#warningBox");
  $("#reason").textContent = "";
  $("#reasonButton").onclick = () => {
    $("#reason").textContent = danger.text;
    assist(state, "warningExplanation", danger.text);
    save(state);
  };
  $("#again").onclick = () => {
    dialog.close();
    clearBoard();
    draw();
    focusBoard();
  };
  dialog.oncancel = () => {
    clearBoard();
    draw();
  };
  $("#anyway").onclick = () => {
    if (serial !== token || !dialog.open) return;
    dialog.close();
    play(move, danger);
  };
  dialog.showModal();
}
function play(move, danger) {
  const { game, player, task, options: o } = state;
  const mine = game.turn() === player;
  const code =
    typeof move === "string"
      ? move
      : move.from + move.to + (move.promotion || "");
  if (task && mine && !analysis.moves.includes(code)) {
    state.errors++;
    state.miss = task.title;
    const feedback = analysis.failures?.[code] || task.instead;
    if (policy(state).check || o.timing === "end")
      return finish(false, "Das Ziel wurde noch nicht erreicht. " + feedback);
    assist(state, "retry", code);
    save(state);
    const message =
      policy(state).hidden || o.help === "off"
        ? "Das Ziel ist noch nicht erreicht. Versuche es erneut."
        : feedback;
    comment("Noch ein Versuch", message);
    reply(message);
    draw();
    return;
  }
  if (task?.choices) return finish(true, task.choices[code] + ". " + task.why);
  const m = game.move(move);
  const event = eventFor(m, state.events.length, danger);
  state.events.push(event);
  if (state.options.detail === "long" && state.events.length > 1) {
    const previous = state.events.at(-2);
    if (!mine && previous.color === player)
      previous.text += " Gespielte Antwort: " + m.san + ".";
  }
  if (mine) {
    if (state.target && analysis?.motif === state.target && !game.isDraw()) {
      event.target = analysis.moves.includes(code) ? "success" : "miss";
      if (event.target === "success" && analysis.targets?.[code]) {
        event.target = "incomplete";
        event.square = analysis.targets[code];
      }
    }
    const prior = state.events.at(-3);
    if (prior?.target === "incomplete" && prior.square)
      prior.target =
        analysis?.continuations?.includes(code) || game.isCheckmate()
          ? "success"
          : "miss";
    if (state.target && analysis?.principle?.length)
      event.target = analysis.principle.includes(code)
        ? "success"
        : "alternative";
    if (
      analysis?.opportunity &&
      analysis.moves.includes(code) &&
      !analysis.targets?.[code]
    )
      state.idea = "Gefunden · " + analysis.opportunity + " (" + m.san + ")";
    else if (m.isKingsideCastle() || m.isQueensideCastle())
      state.idea = "Du hast rochiert.";
    else if (m.promotion) state.idea = "Du hast einen Bauern umgewandelt.";
    if (
      !game.isGameOver() &&
      analysis?.opportunity &&
      !analysis.moves.includes(code)
    )
      state.miss = analysis.opportunity;
    comment(
      "Dein Zug · " + m.san,
      visible(state, event.ply, state.events.length)
        ? event.text
        : "Zug gespeichert.",
    );
  } else {
    const previous = state.events.at(-2);
    if (
      previous &&
      o.timing === "reply" &&
      visible(state, previous.ply, state.events.length)
    ) {
      comment(
        "Clue · " + m.san + " · Dein Zug " + previous.move,
        previous.text,
      );
    } else
      $("#caption").textContent =
        "Clue · " +
        m.san +
        " · " +
        (previous ? "Dein letzter Zug" : "Du bist am Zug");
  }
  if (task) {
    if (mine && analysis.complete.includes(code)) {
      const failed = Object.values(analysis.failures || {})[0];
      return finish(
        true,
        task.why +
          " " +
          explain(m) +
          (failed ? " Zum Vergleich: " + failed : ""),
      );
    }
    if (game.isGameOver())
      return finish(task.kind === "hold" && game.isDraw(), end(game));
  }
  if (!task && progressFor(state).autoFinish)
    return finish(false, "Zugziel erreicht.");
  advance();
}
$("#undo").onclick = () => {
  const { game, player } = state;
  do {
    game.undo();
  } while (game.turn() !== player && game.history().length);
  state.events.length = game.history().length;
  assist(state, "undo");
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
  if (
    task?.kind === "win" &&
    !analysis.proven &&
    hintIndex === 3 &&
    !confirm("Nur ein Vorschlag. Es ist kein Matt bewiesen. Anzeigen?")
  )
    return;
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
  assist(state, "hint", text);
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
  q = q.replace(/([a-h])\s+([1-8])/gi, "$1$2");
  const { task, game, player } = state;
  if (view != null) return reply("Kehre zur aktuellen Stellung zurück.");
  if (policy(state).hidden)
    return reply("Hier übst du selbstständig. Die Erklärung kommt am Ende.");
  if (!state.done && state.options.timing === "reply" && game.turn() !== player)
    return reply("Die Erklärung kommt nach der Antwort.");
  if (!state.done && state.options.suggestions === "0" && /[a-h][1-8]/i.test(q))
    return reply("Zugvorschläge sind ausgeschaltet.");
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
    assist(state, "question", text);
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
function complete(success, verdict, assistance, next) {
  const { game, task, id, options: o, help, errors, player } = state;
  const date = Date.now();
  data[slot(state)] = null;
  data.history.unshift(
    [
      new Date(date).toLocaleDateString("de"),
      task?.title || label("mode"),
      verdict,
      assistance,
      next,
    ].join(" · "),
  );
  if (task) {
    const result = {
      id,
      date,
      success,
      assisted: !!help,
      help,
      kind: task.kind,
      version,
      revision,
      position: task.fen,
      aid: state.aid,
      stage: o.stage,
    };
    data.attempts.push(result);
    const item = data.items.find((x) => x.id === state.itemId);
    if (item) repeat(item, result, schedule(data.items));
    else if (errors || (help && success) || (game.isGameOver() && !success)) {
      const queued = practiceItem(id, task.fen, task.kind, date, o.stage);
      repeat(queued, result, schedule(data.items));
      data.items.push(queued);
    }
  } else if (progressFor(state).ready) {
    data.jobs.push({ ...snapshot(state), date });
    $("#openResult").hidden = false;
  }
  persist();
  dash.process();
}
function finish(success, message) {
  cancel();
  state.done = true;
  state.success = success;
  lines = [];
  clearBoard();
  $("#choices").replaceChildren();
  $("#hint").hidden = true;
  const { task, game, help, errors, options: o, miss, idea } = state;
  const verdict = success ? (task ? "Gelöst!" : "Gewonnen!") : "Beendet";
  const assistance = help ? "Mit Hilfe oder Wiederholung" : "Ohne Hilfe";
  const next =
    task && o.stage !== "3"
      ? task.title +
        " · " +
        ["Üben", "Weiter üben", "Selbst versuchen"][o.stage]
      : miss || "Matt in einem Zug";
  const proof = mateEvidence(game);
  lines = proof.lines;
  comment(assistance, verdict + " " + message + " " + proof.text);
  const review = [
    "Gelungen · " +
      (success
        ? task?.why || "Du hast mattgesetzt."
        : idea || "Noch keine sichere Beobachtung."),
    "Verpasst · " + (miss || "Keine belegte Chance."),
    "Als Nächstes · " + next,
    "Hilfen: " + help + " · Fehlversuche: " + errors,
  ];
  if (state.target) {
    const seen = state.events.filter(
      (e) => e.color === state.player && e.target,
    );
    review.push(
      "Spielziel · " +
        activity(state.target, state.player).title +
        " · " +
        (seen.length
          ? seen.filter((e) => e.target === "success").length +
            " von " +
            seen.length +
            " genutzt, " +
            seen.filter((e) => e.target === "alternative").length +
            " andere Ideen, " +
            seen.filter((e) => e.target === "incomplete").length +
            " offen."
          : "Keine sicher beobachtete Gelegenheit."),
    );
  }
  if (!task && !original && !progressFor(state).ready)
    review.push("Vorzeitig beendet · keine Diagnose.");
  if (!original) {
    const before = coachXp(data.attempts);
    complete(success, verdict, assistance, next);
    if (task && success) {
      const total = coachXp(data.attempts);
      review.unshift(
        total > before
          ? "+" + challengeXp + " XP · " + total + " Coach-XP"
          : help
            ? "Mit Hilfe geübt. Für diesen Versuch gibt es keine neuen XP."
            : "Für diese Aufgabe hast du schon XP erhalten.",
      );
    }
  }
  $("#review").textContent = review.join("\n");
  draw();
}
$("#finish").onclick = () => {
  if (!state || original || state.done || view != null) return;
  if (!state.task && progressFor(state).pause) {
    const pausedId = state.id;
    save(state);
    setup();
    if (location.hash === "#analyse") {
      $("#paused").hidden = false;
      $("#paused").focus();
    } else
      $(
        data.analysisGame?.id === pausedId ? "#resumeAnalysis" : "#resume",
      ).focus();
    return;
  }
  finish(false, end(state.game) || (state.task ? "" : "Partie abgeschlossen."));
};
$("#next").onclick = () =>
  exercise(state.task.kind, String((+state.options.stage + 1) % 4));
$("#transfer").onclick = () => {
  const { task, player } = state;
  const stage = ["3", "2", "1", "0"].find(
    (i) => activity(task.kind, player, i).fen !== task.fen,
  );
  exercise(task.kind, stage, null, { preset: "check" });
};
$("#pair").onclick = () => exercise(pairs[state.task.kind], "1");
$("#handoff").onclick = () => {
  const { task, player, options: o } = state;
  const kind = task.kind;
  const stage = String((+o.stage + 1) % 4);
  if (paths.opening.includes(kind)) {
    const next = activity(kind, player, stage);
    if (
      !confirm(
        "Eröffnung spielen: " + next.goal + " Danach geht es frei weiter.",
      )
    )
      return;
    const settings = {
      ...o,
      level: "1",
      mode: "opening",
      topic: kind,
      opening: "free",
      stage,
    };
    start({ ...fresh(settings, player, new Chess(next.fen)), target: kind });
  } else if (
    ["loose", "fork", "skewer", "pin", "discovery", "recognise"].includes(kind)
  ) {
    const target = kind === "recognise" ? "fork" : kind;
    if (
      !confirm(
        "Lernpartie · " +
          activity(target, player).title +
          ". Ob eine Chance entsteht, hängt von den Zügen ab.",
      )
    )
      return;
    start({
      ...fresh(
        { ...o, mode: "guided", topic: target, level: "1" },
        player,
        new Chess(),
      ),
      target,
    });
  } else {
    const target = kind === "status" ? "mate" : kind;
    if (
      confirm("Vorbereitete Stellung · " + activity(target, player, stage).goal)
    )
      exercise(target, stage);
  }
};
$("#continue").onclick = () => {
  const { options, game, player } = state;
  const next = fresh(
    { ...options, level: "1", mode: "free", topic: "mixed", opening: "lesson" },
    player,
    new Chess(game.fen()),
  );
  start(next);
};
$("#branch").onclick = () => {
  if (original?.library) return setup();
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
    assist(original, "branch");
    data[slot(original)] = snapshot(original);
    persist();
  }
  state = {
    ...fresh(
      { ...options, mode: "free", topic: "mixed", length: "0" },
      copy.turn(),
      copy,
    ),
    base: copy.history().length,
    events: original.events.slice(0, copy.history().length),
  };
  $("#review").textContent = "";
  comment("Übungszweig", "Teste andere Züge. Deine Partie bleibt erhalten.");
  advance();
  focusBoard();
};
$("#mark").onclick = async () => {
  const token = serial,
    fen =
      view == null
        ? state.game.fen()
        : state.events[view - 1]?.after || state.events[0]?.before;
  let kind;
  try {
    kind = await job("derive", fen).promise;
  } catch {}
  if (token !== serial) return;
  addItem(practiceItem(state.id, fen, kind, Date.now()));
  reply(
    kind
      ? "Geprüfte Aufgabe gespeichert."
      : "Als Stellung zur Analyse gespeichert.",
  );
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
  if (policy(state).hidden) return reply("Erklärungen gibt es am Ende.");
  const previous = reading;
  reading = true;
  synth.cancel();
  speak($("#comment").textContent);
  reading = previous;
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
    const session = state;
    record.onresult = (e) => {
      if (state !== session) return;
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
if (location.hash === "#analyse") {
  document.body.classList.add("analysis-page");
  $("h1").textContent = "Analysepartie";
  $("#training").open = true;
  $("h1").tabIndex = -1;
}
initialize()
  .then(() => {
    setup();
    $("#setup").inert = false;
    if (location.hash === "#berichte") showReports();
    dash.process();
  })
  .catch(() => notify("Profile konnten nicht geöffnet werden."));
