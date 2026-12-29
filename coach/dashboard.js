import { renderGame, showTrend } from "./cockpit.js";
import { ownMoves, renderOverview, suggestions, takeaways } from "./report.js";
import { coachXp } from "../src/learning/coachXp.ts";
import {
  data,
  activate,
  learners,
  newLearner,
  persist,
  imported,
} from "./library.js";
import {
  current,
  due,
  removeReport,
  commitReport,
  removeItem,
  practiceItem,
} from "./evidence.js";
import { activity } from "./lessons.js";
import { job } from "./jobs.js";
const $ = (id) => document.getElementById(id);
const title = (k) => (k ? activity(k, "w").title : "Analyse");
const date = (t) => new Date(t).toLocaleDateString("de");
function panel(parent, title, body) {
  const card = document.createElement("article");
  const heading = document.createElement("strong"),
    p = document.createElement("p"),
    actions = document.createElement("div");
  heading.textContent = title;
  p.textContent = body;
  actions.className = "actions";
  card.append(heading, p, actions);
  parent.append(card);
  return {
    card,
    add(label, run) {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = run;
      actions.append(b);
    },
  };
}
export function notify(text) {
  $("notice").textContent = text;
}
export function addItem(item) {
  if (!data.items.some((x) => x.id === item.id)) data.items.push(item);
  persist();
}
let processing,
  epoch = 0;
export function dashboard({
  setup,
  exercise: beginExercise,
  inspect,
  refreshBooks,
}) {
  function exercise(...args) {
    if (
      !data.active ||
      confirm("Die Übung ersetzt deine gespeicherte Partie. Starten?")
    )
      beginExercise(...args);
  }
  function list() {
    const all = data.items.filter((x) => x.status !== "removed");
    return all.filter(
      (x) => !$("filter").value || $("filter").value === x.kind,
    );
  }
  async function practice(item) {
    const profile = data.id;
    try {
      if (!current(item) || !(await job("validateItem", item).promise))
        throw Error();
      if (data.id === profile && !$("setup").hidden)
        exercise(item.kind, item.stage, item);
    } catch {
      notify(
        "Diese Stellung ist nicht mehr sicher geprüft. Sie bleibt zur Analyse erhalten.",
      );
    }
  }
  function items() {
    $("items").replaceChildren();
    $("retry").hidden = !due(data.items).length;
    if (data.active && !current(data.active)) {
      const { add } = panel(
        $("items"),
        "Frühere Partie",
        "Veraltete Prüfung · nur zur Analyse",
      );
      add("Ansehen", () => inspect(data.active.root, data.active.moves));
    }
    $("topicPractice").disabled = !list().some(
      (x) => x.status === "ready" && current(x),
    );
    for (const item of list()) {
      const { add } = panel(
        $("items"),
        title(item.kind),
        [
          date(item.date),
          item.status === "hidden"
            ? "Ausgeblendet"
            : !current(item)
              ? "Erneut prüfen"
              : item.kind
                ? "Fällig ab " + date(item.due)
                : "Nur zur Analyse",
          item.attempts.length + " Versuche",
        ].join(" · "),
      );
      if (item.kind && !current(item))
        add("Erneut prüfen", async () => {
          const learner = data;
          try {
            if (!(await job("validateItem", item).promise) || learner !== data)
              throw Error();
            const next = practiceItem(
              item.gameId || crypto.randomUUID(),
              item.fen,
              item.kind,
              Date.now(),
              item.stage,
            );
            item.status = "hidden";
            addItem(next);
            render();
          } catch {
            notify("Nur die frühere Analyse ist verfügbar.");
          }
        });
      if (item.kind && current(item)) add("Wiederholen", () => practice(item));
      add("Ansehen", () => inspect(item.fen));
      if (item.kind)
        add(item.status === "hidden" ? "Einblenden" : "Ausblenden", () => {
          item.status = item.status === "hidden" ? "ready" : "hidden";
          persist();
          items();
        });
      add("Entfernen", () => {
        if (confirm("Aus der Liste entfernen?")) {
          removeItem(data, item.id);
          persist();
          render();
        }
      });
    }
  }
  function jump(id) {
    $(id).focus({ preventScroll: true });
    $(id).scrollIntoView({ block: "start" });
  }
  $("toGame").onclick = () => jump("gameHeading");
  $("toProfile").onclick = () => jump("reportHeading");
  function choose(row, focus = true) {
    if (!row) return;
    $("latest").hidden = false;
    $("pickLabel").hidden = false;
    $("pickGame").value = row.id;
    $("latest").replaceChildren();
    if (current(row)) renderGame(row, inspect, title);
    else
      $("latest").textContent =
        "Diese Analyse ist veraltet. Unter „Alle Partieberichte“ kannst du sie neu prüfen.";
    if (focus) jump("gameHeading");
  }
  function report(parent, r) {
    const { card, add } = panel(
      parent,
      date(r.date) + " · " + (r.player === "w" ? "Weiß" : "Schwarz"),
      !current(r)
        ? "Prüfung veraltet"
        : r.observations.length +
            " Beobachtungen · " +
            ownMoves(r) +
            " eigene Züge · " +
            r.moves.length +
            " Züge beider Seiten",
    );
    if (!current(r))
      add("Neu prüfen", () => {
        if (!data.jobs.some((x) => x.id === r.id))
          data.jobs.push({ ...r, observations: [], offset: 0 });
        persist();
        process();
      });
    if (current(r)) add("Analyse öffnen", () => choose(r));
    add("Partie ansehen", () => inspect(r.root, r.moves));
    add("Bericht löschen", () => {
      if (confirm("Bericht löschen und Lernprofil neu berechnen?")) {
        stop();
        removeReport(data, r.id);
        persist();
        render();
        process();
      }
    });
  }
  function render() {
    $("who").textContent = data.name;
    $("xp").textContent =
      data.name + " · " + coachXp(data.attempts) + " Coach-XP";
    $("learner").replaceChildren(
      ...learners().map((x) => new Option(x.name, x.id)),
    );
    $("learner").value = data.id;
    const chosen = $("filter").value;
    $("filter").replaceChildren(
      new Option("Alle", ""),
      ...[...new Set(data.items.map((x) => x.kind).filter(Boolean))].map(
        (k) => new Option(title(k), k),
      ),
    );
    if ([...$("filter").options].some((o) => o.value === chosen))
      $("filter").value = chosen;
    items();
    $("history").replaceChildren(
      ...data.history.map((text) => {
        const el = document.createElement("li");
        el.textContent = text;
        return el;
      }),
    );
    const [strength, focus] = takeaways(data.summary, title);
    $("strength").textContent = strength;
    $("practiceFocus").textContent = focus;
    $("profile").replaceChildren();
    $("morePractice").replaceChildren();
    const topics = suggestions(data.summary);
    $("moreTopics").hidden = topics.length <= 3;
    for (const [i, s] of topics.entries()) {
      const row = document.createElement("li");
      const button = document.createElement("button");
      const label = document.createElement("b");
      const detail = document.createElement("span");
      const action = document.createElement("strong");
      label.textContent = title(s.kind);
      detail.textContent = s.tip ?? s.advice;
      if (!s.tip) {
        const counts = document.createElement("small");
        counts.textContent =
          s.independent +
          " selbstständig · " +
          s.assisted +
          " mit Hilfe · " +
          s.misses +
          " verpasst";
        detail.append(counts);
      }
      action.textContent = "Start →";
      button.append(label, detail, action);
      button.onclick = () => exercise(s.kind, "1");
      row.append(button);
      $(i < 3 ? "profile" : "morePractice").append(row);
    }
    renderOverview(data);
    showTrend(data, choose);
    const sorted = [...data.reports].sort((a, b) => b.date - a.date);
    $("latest").hidden = data.jobs.length > 0;
    $("pickLabel").hidden = !sorted.length || data.jobs.length > 0;
    $("pickGame").replaceChildren(
      ...sorted.map(
        (r, i) =>
          new Option(
            "#" +
              (sorted.length - i) +
              " · " +
              new Date(r.date).toLocaleString("de", {
                dateStyle: "short",
                timeStyle: "short",
              }) +
              " · " +
              (r.player === "w" ? "Weiß" : "Schwarz") +
              " · " +
              ownMoves(r) +
              " eigene Züge",
            r.id,
          ),
      ),
    );
    $("pickGame").onchange = () =>
      choose(sorted[$("pickGame").selectedIndex], false);
    $("latest").textContent = sorted.length
      ? ""
      : "Noch keine ausgewertete Partie. Spiele mindestens 10 eigene Züge und wähle „Abschließen & auswerten“. Bei Matt oder Remis startet die Analyse automatisch.";
    $("reports").replaceChildren();
    if (sorted.length && !data.jobs.length) choose(sorted[0], false);
    for (const row of sorted) report($("reports"), row);
    refreshBooks();
  }
  function stop() {
    epoch++;
    processing?.cancel();
    processing = null;
    $("processing").textContent = "";
    $("retryJob").hidden = true;
  }
  async function process() {
    if (processing || !data.jobs.length) return;
    const token = epoch,
      row = data.jobs[0];
    $("latest").hidden = true;
    $("processing").textContent = "Partie wird geprüft …";
    $("retryJob").hidden = true;
    processing = job("diagnose", row, 60000);
    try {
      const result = await processing.promise;
      if (token !== epoch) return;
      if (result.offset < result.moves.length) data.jobs[0] = result;
      else {
        commitReport(data, result);
        data.jobs.shift();
      }
      await persist();
      if (token !== epoch) return;
      processing = null;
      $("processing").textContent = data.jobs.length
        ? ""
        : "Dein Bericht ist fertig.";
      if (!$("setup").hidden) render();
      process();
    } catch {
      if (token !== epoch) return;
      processing = null;
      $("processing").textContent =
        "Analyse unterbrochen. Der vorherige Bericht bleibt erhalten.";
      $("retryJob").hidden = false;
    }
  }
  async function switchTo(next) {
    stop();
    const merging = next.id === data.id;
    await activate(next);
    if (merging) await persist();
    setup();
    process();
  }
  $("learner").onchange = () =>
    switchTo(learners().find((x) => x.id === $("learner").value));
  $("newLearner").onclick = () => {
    const name = prompt("Name oder Spitzname")?.trim().slice(0, 50);
    if (name) switchTo(newLearner(name));
  };
  $("retryJob").onclick = process;
  $("retry").onclick = () => practice(due(data.items)[0]);
  $("filter").onchange = items;
  $("topicPractice").onclick = () =>
    practice(
      due(list())[0] || list().find((x) => x.status === "ready" && current(x)),
    );
  $("backup").onclick = () => {
    const a = document.createElement("a");
    const blob = new Blob([JSON.stringify({ ...data, schema: 2 })], {
      type: "application/json",
    });
    if (blob.size > 25 * 1024 * 1024)
      return notify(
        "Profil größer als 25 MiB. Bitte vor dem Export sichern oder verkleinern.",
      );
    a.href = URL.createObjectURL(blob);
    a.download = "ChessClue-Coach.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  for (const id of ["restoreFile", "importBook"])
    $(id).onchange = async (e) => {
      const file = e.target.files[0],
        profile = data.id,
        book = id === "importBook",
        merge = $("merge").value === "merge";
      e.target.value = "";
      if (!file) return;
      try {
        if (file.size > (book ? 2 : 25) * 1024 * 1024)
          throw Error("Datei zu groß");
        const text = await file.text();
        const result = await job(
          book ? "repertoire" : "decode",
          book ? { text, name: file.name.slice(0, 100) } : text,
          30000,
        ).promise;
        if (data.id !== profile || $("setup").hidden) return;
        if (book) {
          const id = crypto.randomUUID();
          data.books.push({ ...result, id });
          await persist();
          refreshBooks();
          $("book").value = id;
          $("book").onchange();
          $("opening").value = "follow";
        } else await switchTo(imported(result, merge ? data : null));
      } catch (err) {
        notify("Import abgelehnt. " + err.message.slice(0, 140));
      }
    };
  return { render, process };
}
