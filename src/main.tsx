import type { BookPublication } from "./publishing/model";
import { questionLabel } from "./language";
import { menu, navTarget, publicRoute } from "./routes";
import { addMates, diagrams } from "./learning/decks";

import { useMaster } from "./Master";
import SalesPlan from "./SalesPlan";
import { ToolbarXp } from "./learning/ToolbarXp";
import { ChartNoAxesCombined, Flag } from "lucide-react";
import { FeedbackSession, useClearFeedback } from "./feedback";
import { Dashboard, useAudit } from "./quality/dashboard";
import { audit } from "./quality/audit";
import unicorn from "./assets/unicorn.png?inline";
import { deckCards, reopenRenumbered } from "./order";
import { storeVault, readVault } from "./storage";
import {
  lazy,
  Suspense,
  useRef,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { CardAdmin, StudioLink } from "./CardAdmin";
import { Design } from "./design";
import { createRoot } from "react-dom/client";
import {
  PanelsTopLeft,
  Bot,
  Gamepad2,
  ShoppingBag,
  GraduationCap,
  Layers,
  LayoutGrid,
  BookOpen,
  Printer,
  FolderLock,
  ClipboardCheck,
  Plus,
  Search,
  Lock,
  Undo2,
  ArrowLeft,
  Copy,
  Trash2,
  SlidersHorizontal,
  Palette,
  Menu,
  X,
} from "lucide-react";
import {
  create,
  empty,
  parse,
  uid,
  kinds,
  roles,
  themes,
  issues,
  type Project,
  type Card,
} from "./model";
import { samples } from "./samples";
import { approved, printBatch } from "./printBatch";
import { PrintCheck } from "./PrintCheck";
import { restoreMedia, mediaSlots } from "./legacyMedia";
import { openVault, seal, encode } from "./vault";
import { revokeDownloads, save, serialize, read } from "./exchange";
import { face } from "./layout";
import { Field, ImageField } from "./controls";
import { Editor, levels } from "./editor";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "./style.css";
const tabs = [
  "Catalogue",
  "Decks",
  "Curriculum",
  "Review",
  "Print Studio",
  "Workspace",
  "Card design",
];
const icons = [
  LayoutGrid,
  Layers,
  BookOpen,
  ClipboardCheck,
  Printer,
  FolderLock,
  Palette,
];
const vault = "chessclue-v1";
function initial() {
  try {
    return localStorage.getItem(vault) ? empty() : samples();
  } catch {
    return samples();
  }
}
function historyURL(hash: string) {
  window.history.replaceState(
    null,
    "",
    location.pathname + location.search + hash,
  );
}
const BookPublishing = lazy(() => import("./publishing/BookPublishing"));
const StudioPlay = lazy(() => import("./StudioPlay"));
function playRoute() {
  return publicRoute(location.hash);
}
function App() {
  const [play, openPlay] = useState(playRoute);
  useEffect(() => {
    document.documentElement.lang = play ? "de" : "en";
  }, [play]);
  useEffect(() => {
    document.title =
      (menu.find(([hash]) => hash === navTarget(play))?.[1] ??
        (play === "#admin" ? "Kartenansicht" : play ? "Suite" : "Studio")) +
      " · ChessClue";
  }, [play]);
  const [mapRequest, requestMap] = useState(0);
  useEffect(() => {
    function switchArea() {
      const route = playRoute();
      openPlay(route);
      if (route) {
        password("");
        expand(false);
        window.scrollTo(0, 0);
      }
    }
    window.addEventListener("hashchange", switchArea);
    return () => window.removeEventListener("hashchange", switchArea);
  }, []);
  const clearFeedback = useClearFeedback();
  const [expanded, expand] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function closeMenu() {
    expand(false);
    trigger.current?.focus({ preventScroll: true });
  }
  const [book, setBook] = useState<BookPublication>();
  const [p, set] = useState<Project>(initial),
    [history, remember] = useState<Project[]>([]),
    [tab, go] = useState(
      p.cards.length
        ? ["#design", "#modern"].includes(location.hash)
          ? 6
          : 0
        : 5,
    ),
    [id, pick] = useState(""),
    [language, choose] = useState(
      ["#design", "#modern"].includes(location.hash) ? "de" : "en",
    ),
    [text, search] = useState(""),
    [kind, filter] = useState("All types"),
    [sort, order] = useState("Studio order"),
    [deck, select] = useState(""),
    [status, statusSet] = useState("All states"),
    [selected, check] = useState<string[]>([]),
    [pass, password] = useState(""),
    [note, tell] = useState(""),
    [busy, wait] = useState(false),
    [newKind, make] = useState<Card["kind"]>("diagram"),
    [printIds, setPrintIds] = useState<string[] | null>(null),
    [only, restrict] = useState(true),
    [mode, output] = useState("Alternating"),
    [difficulty, rank] = useState("All levels"),
    [stage, step] = useState("All stages"),
    [langFilter, translated] = useState("Any language"),
    [dirty, mark] = useState(false),
    [, refresh] = useState(false);
  useEffect(() => {
    Promise.all([
      document.fonts.load("14px Studio"),
      document.fonts.load("14px StudioTitle"),
    ]).then(() => refresh(true));
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    function onRoute() {
      if (["#design", "#modern"].includes(location.hash) && p.cards.length) {
        go(6);
        pick("");
        password("");
        expand(false);
        if (tab !== 6 && p.languages.includes("de")) choose("de");
      } else if (location.hash === "#studio" && tab === 6) go(0);
    }
    window.addEventListener("hashchange", onRoute);
    return () => window.removeEventListener("hashchange", onRoute);
  }, [p, tab]);
  const difficultyLevels = p.cards.some((c) => c.difficulty === 0)
    ? [0, ...levels]
    : levels;
  useEffect(() => {
    if (difficulty === "D0" && !difficultyLevels.includes(0))
      rank("All levels");
  }, [difficulty, difficultyLevels]);
  const current = useRef(p);
  current.current = p;
  const lang = p.languages.includes(language) ? language : p.languages[0],
    active = p.decks.find((d) => d.id === deck) || p.decks[0];
  const card = p.cards.find((c) => c.id === id);
  function nav(i: number) {
    if (play) {
      openPlay("");
      historyURL("#studio");
    }
    password("");
    if (expanded) closeMenu();
    if (i === 6 || ["#design", "#modern"].includes(location.hash))
      historyURL(i === 6 ? "#modern" : "#studio");
    go(i);
    pick("");
    tell("");
    window.scrollTo(0, 0);
  }
  function update(f: (d: Project) => void, reset = false) {
    if (current.current !== p) return;
    const d = structuredClone(p);
    f(d);
    reopenRenumbered(p, d);
    if (reset)
      d.cards.forEach((c) => {
        c.approved = false;
        c.checks = [];
      });
    remember([...history.slice(-24), p]);
    set(d);
    mark(true);
    tell("");
  }
  function edit(f: (c: Card) => void, preserve = false) {
    update((d) => {
      const c = d.cards.find((x) => x.id === id)!;
      const was = c.approved;
      f(c);
      if (preserve && stale.has(c.id)) {
        c.approved = false;
        c.checks = [];
        delete c.reviewFingerprint;
        return;
      }
      if (preserve && c.checks.length)
        c.reviewFingerprint = report.fingerprints.get(c.id);
      if (!was && c.approved) {
        const full = audit(p);
        if (
          invalid.get(c.id)?.length ||
          full.findings.some(
            (x) => x.severity === "blocker" && x.scope === "project",
          )
        ) {
          c.approved = false;
          return;
        }
        c.reviewFingerprint = full.fingerprints.get(c.id);
      }
      if (!preserve) {
        c.approved = false;
        c.checks = [];
      }
    });
  }
  const [startupProject, cancelStartup] = useState<Project | null>(p);
  const [masterLoaded, setMasterLoaded] = useState(false);
  const autoStart =
    p === startupProject &&
    !dirty &&
    !pass &&
    !id &&
    !text &&
    !selected.length &&
    !deck;
  const master = useMaster({
    // Fetch on every entry. Only parse and audit the collection when Studio is visible.
    autoStart: autoStart && (!play || play === "#admin"),
    loaded: masterLoaded,
    disabled: busy,
    load: (next) => load(next, true, autoStart),
  });
  function load(d: Project, fromMaster = false, startup = false) {
    if (dirty && !confirm("Discard unsaved changes and replace this project?"))
      return false;
    if (!startup) clearFeedback();
    resetAudit();
    setMasterLoaded(fromMaster);
    setBook(undefined);
    set(d);
    remember([]);
    pick("");
    select("");
    check([]);
    setPrintIds(null);
    password("");
    mark(false);
    clear();
    if (!startup) nav(0);
    else if (["#design", "#modern"].includes(location.hash)) {
      go(6);
      if (d.languages.includes("de")) choose("de");
    } else if (tab === 5) go(0);
    return true;
  }
  async function run(f: () => Promise<void>) {
    wait(true);
    tell("");
    try {
      await f();
      tell("Completed successfully");
    } catch (e) {
      tell(
        e instanceof Error && !(e instanceof SyntaxError)
          ? e.message
          : "Could not read the file. Check its format.",
      );
    } finally {
      wait(false);
    }
  }
  function add(duplicate = false) {
    const c =
      duplicate && card
        ? { ...structuredClone(card), id: uid(), checks: [], approved: false }
        : create(newKind, deck || p.decks[0].id);
    update((d) => d.cards.unshift(c));
    nav(0);
    pick(c.id);
  }
  function clear() {
    filter("All types");
    search("");
    select("");
    statusSet("All states");
    rank("All levels");
    step("All stages");
    translated("Any language");
  }
  const { report, resetAudit } = useAudit(p);
  if (play === "#admin") {
    return (
      <main className="card-admin" aria-label="Kartenansicht" inert={busy}>
        <StudioLink />
        {master.loading || (master.failed && autoStart) ? (
          master.controls
        ) : (
          <CardAdmin project={p} lang={lang} />
        )}
      </main>
    );
  }
  const blocking = report.findings.filter(
    (f) => f.severity === "blocker" && f.status !== "resolved",
  );
  const stale = new Set(
    blocking.filter((f) => f.rule === "stale").map((f) => f.entity),
  );
  const invalid = new Map(
    p.cards.map((c) => [
      c.id,
      blocking
        .filter(
          (f) =>
            f.scope === "project" ||
            (f.scope === "objective" && f.entity === c.objective) ||
            (f.scope === "exercise" && f.entity === c.id),
        )
        .map((f) => f.evidence),
    ]),
  );
  const state = (c: Card) =>
    invalid.get(c.id)?.length
      ? "Needs work"
      : approved(c)
        ? "Approved"
        : c.checks.length
          ? "In review"
          : "Draft";
  const list = p.cards.filter(
    (c) =>
      (!deck || c.editions.some((e) => e.deck === deck)) &&
      (kind === "All types" || c.kind === kind) &&
      (status === "All states" || state(c) === status) &&
      (difficulty === "All levels" || "D" + c.difficulty === difficulty) &&
      (stage === "All stages" || c.stage === stage) &&
      (langFilter === "Any language" || c.question[langFilter]) &&
      [
        c.id,
        c.module,
        c.objective,
        ...Object.values(c.question),
        ...Object.values(c.answer),
      ]
        .join(" ")
        .toLowerCase()
        .includes(text.toLowerCase()),
  );
  if (sort !== "Studio order")
    list.sort((a, b) =>
      sort === "Difficulty"
        ? a.difficulty - b.difficulty
        : sort === "Question"
          ? (a.question[lang] || "").localeCompare(b.question[lang] || "")
          : a.id.localeCompare(b.id),
    );
  const members = deckCards(p, active.id);
  const fixedSlot = (c: Card) =>
    active.id.startsWith("mini-") &&
    (c.kind === "rules" || c.kind === "creative");
  const previousSlot = (i: number) => {
    if (fixedSlot(members[i])) return -1;
    let j = i - 1;
    while (j >= 0 && fixedSlot(members[j])) j--;
    return j;
  };
  const layout = p.layout;
  const deckSelect = (all = false) => (
    <label>
      Deck
      <select
        value={all ? deck : active.id}
        onChange={(e) => select(e.target.value)}
      >
        {all && <option value="">All decks</option>}
        {p.decks.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
    </label>
  );
  function newDeck() {
    const name = prompt("Deck name")?.trim();
    if (name) {
      const id = uid();
      update((d) => d.decks.push({ id, name, color: "#56378d", target: "" }));
      select(id);
    }
  }
  const title = card ? "Card editor" : tabs[tab];
  const tools = (
    <div className="actions">
      {history.length > 0 && (
        <button
          title="Undo"
          aria-label="Undo"
          onClick={() => {
            set(history.at(-1)!);
            remember(history.slice(0, -1));
            mark(true);
            pick(history.at(-1)!.cards.some((c) => c.id === id) ? id : "");
            select("");
          }}
        >
          <Undo2 />
        </button>
      )}
      <select
        aria-label="Content language"
        value={lang}
        onChange={(e) => choose(e.target.value)}
      >
        {p.languages.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
      {card ? (
        <>
          <button onClick={() => add(true)}>
            <Copy />
            Duplicate
          </button>
          <button
            aria-label="Delete"
            onClick={() => {
              if (confirm("Delete this card?")) {
                update((d) => (d.cards = d.cards.filter((c) => c.id !== id)));
                check(selected.filter((s) => s !== id));
                pick("");
              }
            }}
          >
            <Trash2 />
          </button>
        </>
      ) : (
        tab === 0 && (
          <>
            <select
              aria-label="New card type"
              value={newKind}
              onChange={(e) => make(e.target.value as Card["kind"])}
            >
              {kinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <button className="primary" onClick={() => add()}>
              <Plus />
              New card
            </button>
          </>
        )
      )}
    </div>
  );
  let body: ReactNode;
  if (play || master.loading) body = null;
  else if (card)
    body = (
      <Editor
        key={id}
        p={p}
        c={card}
        lang={lang}
        change={edit}
        stale={stale.has(card.id)}
        blockers={invalid.get(card.id)}
        review={tab === 3}
      />
    );
  else if (tab === 6)
    body = (
      <Design
        project={p}
        lang={lang}
        apply={(look) =>
          update((d) => {
            d.layout.boardStyle = look;
            for (const c of d.cards)
              if (c.front.length || c.back.length) {
                c.approved = false;
                c.checks = c.checks.filter((r) => r !== "Layout");
              }
          })
        }
      />
    );
  else if (tab === 0 || tab === 3)
    body = (
      <>
        <div className="stats">
          {[
            [p.cards.length, "Total cards"],
            [p.decks.length, "Decks"],
            [p.cards.filter((c) => state(c) === "Approved").length, "Approved"],
            [
              p.cards.filter((c) => state(c) === "Needs work").length,
              "Needs work",
            ],
          ].map(([n, label]) => (
            <div key={label}>
              <strong>{n}</strong> {label}
            </div>
          ))}
        </div>
        <div className="filters">
          <label className="search">
            <Search />
            <input
              placeholder="Search cards, IDs, objectives…"
              aria-label="Search cards"
              value={text}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {deckSelect(true)}
          <Field
            label="Type"
            options={["All types", ...kinds]}
            value={kind}
            edit={filter}
          />
          <Field
            label="Status"
            options={[
              "All states",
              "Approved",
              "Draft",
              "In review",
              "Needs work",
            ]}
            value={status}
            edit={statusSet}
          />
          <Field
            label="Sort"
            options={["Studio order", "Question", "Difficulty", "ID"]}
            value={sort}
            edit={order}
          />
        </div>
        <div className="bar">
          <span>
            {list.length} cards · {selected.length} selected
          </span>
          <button
            onClick={() => check(selected.length ? [] : list.map((c) => c.id))}
          >
            {selected.length ? "Clear selection" : "Select all"}
          </button>
          <details>
            <summary>
              <SlidersHorizontal /> More filters
            </summary>
            <div className="row">
              <Field
                label="Level"
                options={[
                  "All levels",
                  ...difficultyLevels.map((l) => "D" + l),
                ]}
                value={difficulty}
                edit={rank}
              />
              <Field
                label="Stage"
                options={["All stages", ...levels.map((l) => "P" + l)]}
                value={stage}
                edit={step}
              />
              <Field
                label="Translation"
                value={langFilter}
                edit={translated}
                options={["Any language", ...p.languages]}
              />
              <button onClick={clear}>Reset</button>
            </div>
          </details>
        </div>
        <div className="grid">
          {list.map((c) => {
            const edition =
              c.editions.find((e) => e.deck === deck) || c.editions[0];
            return (
              <article key={c.id}>
                <div className="meta">
                  <input
                    aria-label={"Select " + c.id}
                    type="checkbox"
                    checked={selected.includes(c.id)}
                    onChange={() =>
                      check(
                        selected.includes(c.id)
                          ? selected.filter((x) => x !== c.id)
                          : [...selected, c.id],
                      )
                    }
                  />
                  {c.id}
                  <span>{c.kind}</span>
                </div>
                <button
                  className="thumb"
                  onClick={() => {
                    pick(c.id);
                    window.scrollTo(0, 0);
                  }}
                >
                  {face(c, p, lang, edition?.deck || "").svg}
                  <b>
                    {c.kind === "rules"
                      ? c.objective
                      : questionLabel(c.question[lang] || "Untitled card")}
                  </b>
                </button>
                <div className="meta">
                  <em>{state(c)}</em>
                  <span>
                    {c.action ? "Action" : "D" + c.difficulty + "  " + c.stage}
                  </span>
                </div>
                {tab === 3 && (
                  <p>
                    {invalid.get(c.id)?.join(" · ") ||
                      c.checks.length + " of 5 reviews"}
                  </p>
                )}
              </article>
            );
          })}
        </div>
        {!list.length && (
          <p>
            No cards here. <button onClick={clear}>Clear filters</button>
          </p>
        )}
      </>
    );
  else if (tab === 1)
    body = (
      <section className="panel">
        <div className="row">
          {deckSelect()}
          <button onClick={newDeck}>+ Deck</button>
          <button
            disabled={members.length > 0 || p.decks.length === 1}
            onClick={() => {
              update(
                (d) => (d.decks = d.decks.filter((x) => x.id !== active.id)),
              );
              select("");
            }}
          >
            Delete empty deck
          </button>
        </div>
        <div className="row">
          {(["name", "target", "color"] as const).map((k) => (
            <Field
              key={k}
              label={k}
              type={k === "color" ? "color" : "text"}
              value={active[k]}
              edit={(v) =>
                update(
                  (d) => (d.decks.find((x) => x.id === active.id)![k] = v),
                  true,
                )
              }
            />
          ))}
        </div>
        <h2>Reward distribution</h2>
        <div className="stats">
          {(members.some((c) =>
            c.editions.some((e) => e.deck === active.id && e.points === 0),
          )
            ? [0, ...levels]
            : levels
          ).map((l) => (
            <div key={l}>
              <strong>
                {
                  members.filter(
                    (c) =>
                      c.editions.find((e) => e.deck === active.id)?.points ===
                      l,
                  ).length
                }
              </strong>
              {l} pt
            </div>
          ))}
        </div>
        <p>
          Order is specific to this deck. Edit memberships and point values in
          each card.
        </p>
        {members.some(fixedSlot) && (
          <p>
            Rules stay at the start. The imagination card stays in the middle of
            the playing cards.
          </p>
        )}
        {members.map((c, i) => (
          <div className="bar" key={c.id}>
            <button
              disabled={previousSlot(i) < 0}
              onClick={() =>
                update((d) => {
                  const before = previousSlot(i);
                  members.forEach((card, j) => {
                    d.cards[p.cards.indexOf(card)].editions.find(
                      (e) => e.deck === active.id,
                    )!.order = j === i ? before : j === before ? i : j;
                  });
                })
              }
            >
              ↑
            </button>
            <button onClick={() => pick(c.id)}>
              {active.id === "basics" && String(i + 1).padStart(3, "0") + " · "}
              {c.kind === "rules"
                ? c.objective
                : questionLabel(c.question[lang] || c.id)}
            </button>
            <span>
              {c.editions.find((e) => e.deck === active.id)?.points ??
                (c.kind === "rules" ? "Rules" : "Action")}
            </span>
          </div>
        ))}
      </section>
    );
  else if (tab === 2) {
    const data = deck ? members : p.cards;
    const keys = new Set([
      ...levels.concat(6, 7, 8).map((n) => "M0" + n),
      "Knowledge",
      ...data.filter((c) => !c.action).map((c) => c.module),
    ]);
    body = (
      <section className="panel">
        {deckSelect(true)}
        <Dashboard
          report={report}
          drafts={p.cards.filter((c) => !approved(c)).length}
          open={(id) => {
            nav(3);
            pick(id);
          }}
        />
        <h2>Coverage by objective</h2>
        <p>
          Counts by difficulty.{" "}
          {difficultyLevels.includes(0) && "D0 means unrated. "} Empty cells
          indicate areas to review with a trainer.
        </p>
        <div className="scroll">
          <table className="coverage" data-levels={difficultyLevels.length}>
            <thead>
              <tr>
                {[
                  "Module",
                  "Objective",
                  ...difficultyLevels.map((l) => "D" + l),
                  "Stages",
                  "Formats",
                  "Repeated prompts",
                ].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...keys].map((m) => {
                const cards = data.filter((c) => !c.action && c.module === m);
                return [
                  ...new Set(
                    cards.length ? cards.map((c) => c.objective) : [""],
                  ),
                ].map((o) => {
                  const matches = cards.filter((c) => c.objective === o);
                  return (
                    <tr key={m + o}>
                      <td>{m}</td>
                      <td>{o || "—"}</td>
                      {difficultyLevels.map((l) => (
                        <td key={l} data-title={"D" + l}>
                          {matches.filter((c) => c.difficulty === l).length ||
                            "·"}
                        </td>
                      ))}
                      <td data-title="Stages">
                        {[...new Set(matches.map((c) => c.stage))].join(" ") ||
                          "—"}
                      </td>
                      <td data-title="Formats">
                        {[...new Set(matches.map((c) => c.kind))].join(", ") ||
                          "—"}
                      </td>
                      <td data-title="Repeated prompts">
                        {matches.length -
                          new Set(matches.map((c) => c.question[lang])).size}
                      </td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>
        </div>
      </section>
    );
  } else if (tab === 4) {
    const { rows, counts, insertCount } = printBatch(
      p,
      printIds ?? [active.id],
      lang,
      selected,
      only,
    );
    const preview =
      rows[0] ??
      (printIds === null && members[0]
        ? { card: members[0], deck: active.id }
        : null);
    const deckIds = counts.map((d) => d.id);
    body = (
      <div className="work">
        <section className="panel">
          <h2>Proof settings</h2>
          <div className="actions">
            <label>
              <input
                type="checkbox"
                checked={printIds !== null}
                onChange={() =>
                  setPrintIds(printIds === null ? [active.id] : null)
                }
              />{" "}
              Multiple decks
            </label>
            <button onClick={() => setPrintIds(p.decks.map((d) => d.id))}>
              Select all decks
            </button>
            {printIds !== null && (
              <button onClick={() => setPrintIds([])}>Clear decks</button>
            )}
          </div>
          {printIds !== null && (
            <fieldset className="print-decks">
              <legend>
                Print order · {counts.length} of {p.decks.length} decks
              </legend>
              {insertCount > 0 && counts.length > 1 && (
                <p>Deck counts include matching inserts. Each shared A6 card prints once at the start.</p>
              )}
              {p.decks.map(({ id, name }) => {
                const match = counts.find((d) => d.id === id);
                return (
                  <label key={id}>
                    <input
                      type="checkbox"
                      checked={!!match}
                      onChange={() =>
                        setPrintIds(
                          match
                            ? deckIds.filter((k) => k !== id)
                            : [...deckIds, id],
                        )
                      }
                    />
                    <span>{name}</span>
                    {match && <small>{match.count} matched</small>}
                  </label>
                );
              })}
            </fieldset>
          )}
          <div className="row">
            {printIds === null && deckSelect()}
            <Field
              label="Pages"
              options={["Alternating", "Separate", "A4 duplex"]}
              value={mode}
              edit={output}
            />
          </div>
          <label>
            <input
              type="checkbox"
              checked={only}
              onChange={() => restrict(!only)}
            />{" "}
            Approved only
          </label>
          <p aria-live="polite">
            {rows.length} matching cards ·{" "}
            {selected.length
              ? "Catalogue selection"
              : counts.length === 1
                ? "Entire deck"
                : "Selected decks"}{" "}
            · {lang}
            {insertCount > 0 && (
              <>
                <br />
                Shared A6 inserts at the start · {insertCount}
              </>
            )}
          </p>
          {selected.length > 0 && (
            <button onClick={() => check([])}>Clear catalogue selection</button>
          )}
          <PrintCheck
            p={p}
            batch={rows}
            lang={lang}
            decks={deckIds}
            mode={mode}
            only={only}
            run={run}
          />
          <p>
            Local plaintext PDF. A4 uses long-edge duplex at actual size. Verify
            physical alignment and vendor requirements before production.
          </p>
          <button
            onClick={() => run(async () => (await import("./pdf")).insert())}
          >
            Download rules · EN / DE
          </button>
          <p>
            <a href="./ChessClue-Regelkarte-A6.pdf">
              Mini-Decks · Regelkarte A6 (DE)
            </a> ·{" "}
            <a href="./ChessClue-Geschichtenkarte-A6.pdf">
              Geschichtenkarte A6 (DE)
            </a>
          </p>
          <h2>Layout · millimetres</h2>
          <div className="row">
            {(["width", "height", "safe", "bleed", "font"] as const).map(
              (k) => (
                <Field
                  key={k}
                  type="number"
                  label={k}
                  value={layout[k]}
                  edit={(v) => update((d) => (d.layout[k] = +v), true)}
                />
              ),
            )}
          </div>
          <Field
            label="Visual direction"
            options={themes}
            value={layout.theme}
            edit={(v) =>
              update((d) => (d.layout.theme = v as typeof layout.theme), true)
            }
          />
          <details>
            <summary>Brand & teaching palette</summary>
            <ImageField
              label="Original logo"
              value={layout.logo}
              edit={(v) => update((d) => (d.layout.logo = v), true)}
            />
            <ImageField
              label="Purple unicorn"
              value={layout.mascot}
              edit={(v) => update((d) => (d.layout.mascot = v), true)}
            />
            <div className="row">
              <Field
                label="Brand"
                type="color"
                value={layout.brand}
                edit={(v) => update((d) => (d.layout.brand = v), true)}
              />
              {roles.map((r) => (
                <Field
                  key={r}
                  label={r}
                  type="color"
                  value={layout.palette[r]}
                  edit={(v) => update((d) => (d.layout.palette[r] = v), true)}
                />
              ))}
            </div>
          </details>
        </section>
        <div className="preview">
          {preview && (
            <div className="faces">
              {[false, true].map((b) => (
                <div key={String(b)}>
                  {face(preview.card, p, lang, preview.deck, b, true).svg}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  } else
    body = (
      <div className="columns">
        <section className="panel">
          <h2>Encrypted workspace</h2>
          <p>
            Changes stay in memory until saved. Use a unique passphrase of 14+
            characters. Keep an encrypted backup. Lost passphrases cannot be
            recovered.
          </p>
          <Field
            label="Local passphrase"
            type="password"
            value={pass}
            edit={password}
          />
          <div className="actions">
            <button
              className="primary"
              onClick={() =>
                run(async () => {
                  if (
                    localStorage.getItem(vault) &&
                    !confirm("Replace the saved encrypted project?")
                  )
                    return;
                  await storeVault(vault, await seal(p, pass));
                  password("");
                  mark(false);
                })
              }
            >
              Save encrypted
            </button>
            <button
              onClick={() =>
                run(async () => {
                  load(await openVault(await readVault(vault), pass));
                })
              }
            >
              Unlock saved
            </button>
            <button
              onClick={() =>
                run(async () => {
                  save(new Blob([await seal(p, pass)]), "Studio.vault");
                  password("");
                })
              }
            >
              Download vault
            </button>
          </div>
          <h2>Import project</h2>
          <p>
            Enter the passphrase above for .vault files. Import replaces the
            current project.
          </p>
          <input
            aria-label="Import project"
            type="file"
            accept=".json,.csv,.xlsx,.vault"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file)
                run(async () => {
                  load(await read(file, pass));
                });
            }}
          />
          {p.cards.some((c) => c.legacy) && (
            <>
              <h2>Legacy images</h2>
              <p>
                {p.cards.flatMap(mediaSlots).filter((s) => !s.value).length}{" "}
                missing image references. Select original PNG or JPEG files
                together. Existing images are kept.
              </p>
              <label>
                Restore legacy images
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    if (files.length)
                      run(async () => {
                        const cards = structuredClone(p.cards);
                        const count = await restoreMedia(
                          cards,
                          files,
                          async (file) => {
                            if (
                              !["image/png", "image/jpeg"].includes(
                                file.type,
                              ) ||
                              file.size > 3000000
                            )
                              throw Error(
                                "Expected PNG or JPEG under 3 MB: " + file.name,
                              );
                            const bitmap = await createImageBitmap(file);
                            bitmap.close();
                            return (
                              "data:" +
                              file.type +
                              ";base64," +
                              encode(new Uint8Array(await file.arrayBuffer()))
                            );
                          },
                        );
                        if (!count) throw Error("No matching missing images.");
                        update((d) => {
                          d.cards = cards;
                        });
                      });
                  }}
                />
              </label>
            </>
          )}
        </section>
        <section className="panel">
          <h2>Project</h2>
          <div className="actions">
            <button onClick={() => load(empty())}>New project</button>
            <button onClick={() => load(samples())}>Load samples</button>
            <button
              onClick={() => {
                const d = structuredClone(p);
                let count;
                try {
                  count = addMates(d);
                } catch (error) {
                  tell((error as Error).message);
                  return;
                }
                if (count) {
                  update((project) => {
                    project.decks = d.decks;
                    project.cards = d.cards;
                  });
                  nav(0);
                  clear();
                  check([]);
                  select("mate1");
                }
                tell(count + " Lichess cards added · Mate in 1 / Mate in 2");
              }}
            >
              Add Mate · Lichess CC0
            </button>
            <button onClick={() => load(diagrams())}>
              Load diagram examples
            </button>
            <button
              onClick={() => {
                const l = prompt("Language code, e.g. fr")?.trim();
                if (
                  l &&
                  /^[a-z]{2,3}(-[A-Za-z]{2,5})?$/.test(l) &&
                  !p.languages.includes(l)
                ) {
                  update((d) => d.languages.push(l), true);
                  choose(l);
                }
              }}
            >
              + Language
            </button>
          </div>
          <h2>Plaintext export</h2>
          <p>
            Includes all cards, artwork, source fields and review states. Keep
            private files off public services.
          </p>
          <div className="actions">
            {["json", "csv", "xlsx"].map((ext) => (
              <button
                key={ext}
                onClick={() =>
                  run(async () => {
                    if (confirm("Download unencrypted project?"))
                      save(await serialize(p, ext), "Studio." + ext);
                  })
                }
              >
                {ext.toUpperCase()}
              </button>
            ))}
          </div>
          <p>
            <a href="./project.schema.json">JSON Schema</a> ·{" "}
            <a href="./journey/">Release Journey</a>
          </p>
        </section>
      </div>
    );
  return (
    <>
      <aside
        inert={busy}
        onKeyDown={(e) => {
          if (expanded && e.key === "Escape") closeMenu();
        }}
      >
        <button
          ref={trigger}
          className="menu"
          aria-label="Menu"
          aria-expanded={expanded}
          aria-controls="sections"
          onClick={() => expand(!expanded)}
        >
          {expanded ? <X /> : <Menu />}Menu
        </button>
        <div className="word">
          {layout.logo ? (
            <img src={layout.logo} alt="ChessClue" />
          ) : (
            <span className="brand-line">
              <img alt="" src={layout.mascot || unicorn} />
              ChessClue
            </span>
          )}
          <a
            className="suite-home"
            href="#suite"
            onClick={() => {
              requestMap((v) => v + 1);
              expand(false);
            }}
          >
            SUITE
          </a>
          <ToolbarXp key={play} />
        </div>
        <nav
          id="sections"
          aria-label="Studio"
          className={expanded ? "expanded" : ""}
        >
          {menu.map(([href, label], i) => {
            const Icon = [
              GraduationCap,
              ChartNoAxesCombined,
              Gamepad2,
              Bot,
              Layers,
              Printer,
              ShoppingBag,
            ][i];
            return (
              <a
                key={href}
                href={href}
                aria-current={
                  navTarget(play === "#suite" ? "#learn" : play) === href
                    ? "page"
                    : undefined
                }
                onClick={() => {
                  if (location.hash === href && href === "#learn")
                    requestMap((v) => v + 1);
                  expand(false);
                }}
              >
                <Icon />
                {label}
              </a>
            );
          })}
          <details className="management">
            <summary>Management &amp; Admin</summary>
            <div>
              <a href="#admin" onClick={() => expand(false)}>
                <PanelsTopLeft />
                Kartenansicht
              </a>
              {tabs.map((t, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={t}
                    aria-current={
                      !play && tab === i && !card ? "page" : undefined
                    }
                    className={!play && tab === i ? "active" : ""}
                    onClick={() => {
                      if (i === 5) cancelStartup(null);
                      nav(i);
                    }}
                  >
                    <Icon />
                    {t}
                  </button>
                );
              })}
              <a
                href="#verkaufsplan"
                aria-current={play === "#verkaufsplan" ? "page" : undefined}
                onClick={() => expand(false)}
              >
                <Flag />
                Erster Verkauf
              </a>
            </div>
          </details>
        </nav>
        <button
          className="lock"
          aria-label="Lock"
          onClick={() => {
            if (!dirty || confirm("Lock and discard unsaved changes?")) {
              revokeDownloads();
              clearFeedback();
              resetAudit();
              setMasterLoaded(false);
              setBook(undefined);
              setPrintIds(null);
              set(empty());
              remember([]);
              password("");
              clear();
              check([]);
              mark(false);
              nav(5);
              choose("en");
            }
          }}
        >
          <Lock />
          <span>Lock</span>
        </button>
      </aside>
      {play === "#verkaufsplan" ? (
        <SalesPlan />
      ) : navTarget(play) === "#coach" || play === "#analysepartie" ? (
        <div className="studio-play">
          <iframe
            title={play === "#analysepartie" ? "Analysepartie" : "KI-Coach"}
            key={play}
            src={"./coach/index.html" + (play === "#coach/berichte" ? "#berichte" : play === "#analysepartie" ? "#analyse" : "")}
            allow="microphone 'self'"
            className="studio-coach"
          />
        </div>
      ) : play ? (
        <Suspense
          fallback={
            <div className="studio-play" role="status">
              ChessClue …
            </div>
          }
        >
          <StudioPlay mapRequest={mapRequest} />
        </Suspense>
      ) : (
        <main inert={busy}>
          <header>
            <div>
              {card && (
                <button onClick={() => nav(tab)}>
                  <ArrowLeft />
                  {tabs[tab]}
                </button>
              )}
              <h1>{title}</h1>
            </div>
            {tools}
          </header>
          {!card &&
            (tab === 0 ||
              tab === 5 ||
              tab === 6 ||
              master.failed ||
              master.loading) &&
            master.controls}
          {dirty && (
            <button className="unsaved" onClick={() => nav(5)}>
              Unsaved changes · Save in Workspace
            </button>
          )}
          {note && (
            <p role="status" className="panel">
              {note}
            </p>
          )}
          {tab === 4 && !card && (
            <details className="panel">
              <summary>Book Publishing · KDP</summary>
              <Suspense fallback="Loading…">
                <BookPublishing p={p} book={book} update={setBook} run={run} />
              </Suspense>
            </details>
          )}
          {body}
        </main>
      )}
      {busy && <div className="busy">Working locally…</div>}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <FeedbackSession>
    <App />
  </FeedbackSession>,
);
