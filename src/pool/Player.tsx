import { SymbolKey } from "../SymbolKey";
import { displayedMarks, legend } from "../annotations";
import { splitCopy } from "../legacyCopy";
import { useEffect, useRef, useState } from "react";
import { place, square } from "../board";
import { Chess, type Square } from "chess.js";
import { PlayBoard } from "../PlayBoard";
import { empty, originalLook, squares, type Board } from "../model";
import { CardFeedback } from "../feedback";
import {
  label,
  loc,
  words,
  pieces,
  single,
  sets,
  pool,
  type Lang,
  type Exercise,
} from "./catalogue";
import { accepts, branches, example, capacityFor, available } from "./engine";
import { cardMemory, mistakes, practiceDraw } from "./recall";
import { CardText, AnswerText } from "./CardText";
import {
  CheckCircle2,
  CircleHelp,
  Swords,
  BookOpen,
  Crosshair,
  Lightbulb,
  RotateCcw,
  ArrowRight,
} from "lucide-react";

const palette = empty().layout.palette;
const names: Record<string, ReturnType<typeof loc>> = {
  locate: loc("Feldsuche", "Coordinates"),
  identify: loc("Figuren", "Pieces"),
  compare: loc("Brettvergleich", "Compare boards"),
  memory: loc("Schach-Memory", "Memory"),
  detect: loc("Schachdetektiv", "Detective"),
  reach: loc("Bewegungsradius", "Reach"),
  count: loc("Zählen", "Count"),
  move: loc("Schlagen", "Capture"),
  block: loc("Hindernisse", "Obstacles"),
  status: loc("Schach oder Matt", "Check or mate"),
  danger: loc("Gefahrenzone", "Danger zone"),
  save: loc("Schach abwehren", "Escape check"),
  attack: loc("Angriff", "Attack"),
  defend: loc("Deckung", "Defence"),
  arrow: loc("Angriffspfeil", "Attack arrow"),
  team: loc("Gemeinsame Mission", "Joint mission"),
  place: loc("Springer einsetzen", "Place a knight"),
  fork: loc("Springergabel", "Knight fork"),
  pin: loc("Fesselung", "Pin"),
  two: loc("Matt in zwei", "Mate in two"),
  develop: loc("Entwicklung", "Development"),
  mate: loc("Matt in eins", "Mate in one"),
  promote: loc("Umwandlung", "Promotion"),
  unicorn: loc("Rette das Einhorn", "Rescue the unicorn"),
  safe: loc("Dame retten", "Save the queen"),
  fact: loc("Regelwissen", "Chess rules"),
};
function advance(b: Board, path: string) {
  const game = new Chess(b.fen);
  for (const pair of path.match(/\w\d \w\d/g) ?? [])
    game.move({ from: pair.slice(0, 2), to: pair.slice(3) });
  return { ...b, fen: game.fen() };
}
function arrow(
  from: string,
  to: string,
  role: "solution" | "threat" | "focus" = "solution",
): Board["marks"][number] {
  const knight =
    Math.abs((from.charCodeAt(0) - to.charCodeAt(0)) * (+from[1] - +to[1])) ===
    2;
  return {
    from,
    to,
    shape: knight ? "bent" : "arrow",
    role,
    stage: role === "focus" ? 0 : 4,
  };
}
function ring(
  from: string,
  role: "solution" | "focus" | "threat" = "solution",
): Board["marks"][number] {
  return { from, shape: "circle", role, stage: role === "focus" ? 0 : 4 };
}
function solution(e: Exercise, answer: string) {
  const { format: f, card, cue } = e;
  const b = card.front[0],
    parts = answer.split(" ");
  if (!b) return;
  const marks: Board["marks"] = [];
  if (f === "count") return { ...b, marks: e.targets.map((s) => ring(s)) };
  if (f === "status") {
    const game = new Chess(b.fen);
    const king = game.findPiece({ color: "w", type: "k" })[0];
    return {
      ...b,
      marks: [
        ...game.attackers(king, "b").map((s) => arrow(s, king, "threat")),
        ...game.moves({ verbose: true }).map((m) => ring(m.to)),
      ],
    };
  }
  if (f === "memory") marks.push(ring(parts[1]));
  else if (f === "unicorn") {
    const start = squares(b.fen)!.indexOf("N");
    let at = "abcdefgh"[start % 8] + (8 - Math.floor(start / 8));
    for (const dest of parts) {
      marks.push(arrow(at, dest));
      at = dest;
    }
  } else if (f === "team")
    marks.push(ring(parts[0], "threat"), arrow(parts[1], parts[2]));
  else if (sets.includes(f) || single.includes(f)) {
    for (const s of parts)
      marks.push(ring(s, f === "danger" ? "threat" : "solution"));
    if (["save", "safe"].includes(f)) marks.push(arrow(cue, parts[0]));
    if (["place", "fork"].includes(f)) {
      const cells = squares(b.fen)!;
      for (const p of ["r", "q"]) {
        const i = cells.indexOf(p);
        marks.push(
          arrow(
            parts[0],
            "abcdefgh"[i % 8] + (8 - Math.floor(i / 8)),
            "threat",
          ),
        );
      }
    }
  } else marks.push(arrow(parts[0], parts[1]));
  if (f === "fork" || f === "place") {
    const base =
      f === "fork"
        ? { ...b, fen: place(b, square(squares(b.fen)!.indexOf("N")), ".") }
        : b;
    return { ...b, fen: place(base, parts[0], "N"), marks };
  }
  return { ...b, marks };
}
export function dangerLines(board: Board, origin: string, targets: string) {
  const vacant = { ...board, fen: place(board, origin, ".") };
  return targets.split(" ").map((target) => {
    const fen = place(vacant, target, "K");
    const attackers = new Chess(fen, { skipValidation: true }).attackers(
      target as Square,
      "b",
    );
    return {
      target,
      attackers,
      board: {
        ...board,
        fen,
        marks: attackers.map((s) => arrow(s, target, "threat")),
      },
    };
  });
}
type Props = {
  e: Exercise;
  lang: Lang;
  submit: (value: string) => void;
  locked?: boolean;
  reveal?: string;
  onHint?: () => void;
  help?: boolean;
  role?: "attack" | "defence";
};
export function Question({
  e,
  lang,
  submit,
  locked = false,
  reveal,
  onHint,
  help = true,
  role,
}: Props) {
  const { card, format: f } = e,
    t = (de: string, en: string) => (lang === "de" ? de : en);
  const [danger, inspect] = useState("");
  const [p, set] = useState<string[]>([]),
    [hidden, hide] = useState(false),
    [hint, show] = useState(0),
    [number, count] = useState(""),
    [repair, fix] = useState("");
  const done = reveal !== undefined;
  const correct = done && accepts(e, reveal);
  const chosen = correct ? reveal : example(e);
  const memory = f === "memory",
    two = f === "two",
    many = sets.includes(f);
  const first = card.front[0],
    second = card.front[1];
  const copy = splitCopy(card.question[lang], lang);
  const tips = [
    ...new Set(
      [
        ...copy.hints,
        ...card.hints.flatMap((h) => {
          const clean = splitCopy(h[lang] ?? "", lang);
          return [clean.question, ...clean.hints];
        }),
      ].filter(Boolean),
    ),
  ];
  const prompt =
    role === "attack"
      ? "Deine Rolle · Wer gibt Schach?"
      : role === "defence"
        ? "Deine Rolle · Wehre das Schach ohne Königszug ab. Wähle Start und Ziel."
        : copy.question;
  const responses =
    f === "fact"
      ? card.options.map((o) => o.id)
      : f === "status"
        ? ["mate", "check", "stale", "free"]
        : memory && hidden
          ? [..."QRBNPqrbnp"]
          : [];
  const replies = two ? branches(e) : [];
  const step = Math.floor(p.length / 2) - 1;
  const inLine =
    two &&
    step >= 0 &&
    p.slice(0, 2).join(" ") === example(e).slice(0, 5) &&
    step < replies.length;
  const current = inLine
    ? advance(first, p.slice(0, 2).join(" ") + " " + replies[step])
    : first;
  const disabled = done || locked;
  const repairBoard = () => {
    const board = { ...first, fen: place(first, e.cue, ".") };
    const black = square(squares(board.fen)!.indexOf("k"));
    const valid =
      repair &&
      Math.max(
        Math.abs(+repair[1] - +black[1]),
        Math.abs(repair.charCodeAt(0) - black.charCodeAt(0)),
      ) > 1;
    return (
      <>
        <p role="status">
          {valid
            ? t("Jetzt stehen die Könige sicher.", "Both kings are safe now.")
            : t(
                "Versetze den weißen König auf ein sicheres Feld.",
                "Place the white king on a safe square.",
              )}
        </p>
        {render(
          valid ? { ...board, fen: place(board, repair, "K") } : board,
          fix,
        )}
      </>
    );
  };
  const open = f === "unicorn" || many;
  function pick(s: string) {
    if (disabled) return;
    if (single.includes(f) || role === "attack") {
      set([s]);
      submit(s);
      return;
    }
    if (many) {
      set(p.includes(s) ? p.filter((v) => v !== s) : [...p, s]);
      return;
    }
    const a = [...p, s],
      v = a.join(" ");
    if (a.length > 32) return;
    set(a);
    if (open) return;
    if (
      two &&
      v.slice(0, 5) === example(e).slice(0, 5) &&
      a.length < 2 + replies.length * 2
    )
      return;
    if (a.length >= (f === "team" && !role ? 3 : 2)) submit(v);
  }
  function render(b: Board, onSelect?: (s: string) => void, caption?: string) {
    b = { ...b, marks: displayedMarks(b, done ? 4 : Math.min(hint, 3)) };
    const description = [
      caption || t("Spielbrett", "Board"),
      b.orientation === "black"
        ? t("Sicht von Schwarz", "Black perspective")
        : t("Sicht von Weiß", "White perspective"),
      ...[...squares(b.fen)!].flatMap((piece, i) =>
        piece === "." ? [] : [square(i) + " " + label(piece, lang)],
      ),
      ...b.marks.map(
        (m) =>
          (lang === "de" ? legend[m.role].meaning : m.role) +
          " " +
          m.from +
          (m.to ? " → " + m.to : ""),
      ),
    ].join(", ");
    return (
      <figure>
        {caption && <figcaption>{caption}</figcaption>}
        <svg
          viewBox="-.72 -.03 8.78 8.78"
          role={onSelect ? "group" : "img"}
          aria-label={description}
        >
          <PlayBoard
            lang={lang}
            board={b}
            style={{ ...originalLook, pieces: "pals" }}
            palette={palette}
            select={onSelect}
          />
        </svg>
      </figure>
    );
  }
  const selected = (inLine ? p.slice(2 + 2 * step) : p).filter(
    (s) => s.length === 2,
  );
  const board = (b: Board) => ({
    ...b,
    marks: [...b.marks, ...selected.map((s) => ring(s, "focus"))],
  });
  const canPick =
    !disabled &&
    !["count", "status", "fact"].includes(f) &&
    (!memory || (hidden && p.length === 1));
  let sol = done ? solution(e, chosen) : undefined;
  const dangerMap =
    done && f === "danger" ? dangerLines(first, e.cue, chosen) : [];
  const line = dangerMap.find((v) => v.target === danger);
  if (line) sol = line.board;
  const alternatives = e.solutions.filter((s) => s !== chosen);
  const FormatIcon =
    f === "fact" ? BookOpen : f === "team" ? Swords : Crosshair;
  const solvedTerms = done
    ? [
        label(chosen, lang),
        ...chosen.split(" ").filter((x) => /^[a-h][1-8]$/.test(x)),
      ]
    : [];
  if (done && f === "identify") solvedTerms.push(pieces[e.cue][lang]);
  const answerOptions = card.options.filter((option) => option.correct);
  const optionLabel = (value: string) =>
    splitCopy(
      card.options.find((o) => o.id === value)?.text[lang] ??
        label(value, lang),
      lang,
    ).question;
  const explanationTerms =
    f !== "fact"
      ? solvedTerms
      : done &&
          !["yes", "no"].includes(chosen) &&
          answerOptions.length === 1 &&
          answerOptions[0].id === chosen &&
          card.options.filter(
            (o) =>
              optionLabel(o.id).toLowerCase() ===
              optionLabel(chosen).toLowerCase(),
          ).length === 1
        ? [optionLabel(chosen)]
        : [];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [done]);
  return (
    <div
      className="pool-question"
      data-id={e.family}
      data-exercise={e.card.id}
      data-format={f}
      lang={lang}
    >
      <div className="pool-copy">
        <div className="card-kicker">
          <FormatIcon size={17} aria-hidden="true" />
          {names[f][lang]}
          <span>{f === "fact" ? t("Wissen", "Knowledge") : card.module}</span>
        </div>
        <h2 tabIndex={-1} ref={heading}>
          <CardText text={done ? copy.question : prompt} answers={[]} />
        </h2>
        {first?.kind === "teaching" && (
          <small className="diagram-note">
            {f === "detect"
              ? t(
                  "Absichtlicher Fehler · Könige kontrollieren alle Nachbarfelder.",
                  "Deliberate error · Kings control all adjacent squares.",
                )
              : t("Übungsbild", "Teaching diagram")}
          </small>
        )}
        {first && <SymbolKey lang={lang} />}
        {done ? (
          <div
            className="pool-result"
            role="status"
            data-result={role ? "team" : correct ? "right" : "review"}
          >
            <strong>
              {correct ? (
                <CheckCircle2 size={20} aria-hidden="true" />
              ) : (
                <CircleHelp size={20} aria-hidden="true" />
              )}
              {role
                ? t("Gemeinsame Lösung", "Team solution")
                : correct
                  ? t("Richtig!", "Correct!")
                  : t("Schau noch einmal hin.", "Take another look.")}
            </strong>
            {!correct && !role && reveal && (
              <p>
                {t("Deine Wahl", "Your answer")} ·{" "}
                <span className="answer-token wrong">
                  {f === "fact" ? (
                    optionLabel(reveal)
                  ) : (
                    <AnswerText value={reveal} lang={lang} format={f} />
                  )}
                </span>
              </p>
            )}
            <p>
              {t("Lösung", "Solution")} ·{" "}
              <span className="answer-token right">
                {f === "fact" ? (
                  optionLabel(chosen)
                ) : (
                  <AnswerText
                    value={two ? chosen.slice(0, 5) : chosen}
                    lang={lang}
                    format={f}
                  />
                )}
              </span>
            </p>
            {two &&
              replies.map((r, i) => (
                <p key={r}>
                  {t("Nach", "After")} {label(r, lang)} ·{" "}
                  <span className="answer-token right">
                    {label(chosen.slice(6 + i * 6, 11 + i * 6), lang)} #
                  </span>
                </p>
              ))}
            {!two && alternatives.length > 0 && (
              <details>
                <summary>{t("Weitere Lösungen", "Other solutions")}</summary>
                {alternatives.map((s) => (
                  <p key={s}>
                    <span className="answer-token right">
                      <AnswerText value={s} lang={lang} format={f} />
                    </span>
                  </p>
                ))}
              </details>
            )}
            <p className="reason">
              <CardText
                text={card.explanation[lang]}
                answers={explanationTerms}
              />
            </p>
            {dangerMap.length > 0 && (
              <div className="pool-actions">
                {dangerMap.map(({ target, attackers }) => (
                  <button
                    key={target}
                    aria-pressed={danger === target}
                    onClick={() => inspect(danger === target ? "" : target)}
                  >
                    {attackers.join(", ")} → {target}
                  </button>
                ))}
              </div>
            )}
            {card.source && (
              <p>
                <a href={card.source} target="_blank" rel="noreferrer">
                  {card.source.includes("britannica")
                    ? t("Quelle · Britannica", "Source · Britannica")
                    : t("Quelle · FIDE-Regeln", "Source · FIDE Laws")}
                </a>
              </p>
            )}
          </div>
        ) : (
          <>
            {help && tips.length > 0 && (
              <>
                <button
                  aria-expanded={hint > 0}
                  onClick={() => {
                    if (!hint) onHint?.();
                    show(hint === tips.length ? 0 : hint + 1);
                  }}
                >
                  <Lightbulb size={18} />
                  {!hint
                    ? t("Tipp", "Hint")
                    : hint < tips.length
                      ? t("Nächster Tipp", "Next hint")
                      : t("Tipps ausblenden", "Hide hints")}
                </button>
                <div aria-live="polite">
                  {tips.slice(0, hint).map((tip) => (
                    <p className="card-hint" key={tip}>
                      <CardText text={tip} />
                    </p>
                  ))}
                </div>
              </>
            )}
            {memory && !hidden && (
              <button className="cta" onClick={() => hide(true)}>
                {t("Ich bin bereit", "I’m ready")}
              </button>
            )}
            {memory && hidden && (
              <p>
                {t(
                  "Wähle die fehlende Figur und dann ihr Feld.",
                  "Choose the missing piece, then its square.",
                )}
              </p>
            )}
            {responses.length > 0 && (
              <div className="pool-actions answers">
                {responses.map((s) => (
                  <button
                    data-response={s}
                    key={s}
                    disabled={disabled}
                    aria-pressed={p[0] === s}
                    onClick={() => (memory ? set([s]) : submit(s))}
                  >
                    {f === "fact" ? optionLabel(s) : label(s, lang)}
                  </button>
                ))}
              </div>
            )}
            {f === "count" && (
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  if (number) submit(String(Number(number)));
                }}
              >
                <input
                  required
                  disabled={disabled}
                  type="number"
                  min="0"
                  max="63"
                  aria-label={t("Anzahl", "Count")}
                  value={number}
                  onChange={(ev) => count(ev.target.value)}
                />
                <button disabled={disabled}>{t("Prüfen", "Check")}</button>
              </form>
            )}
            {inLine && (
              <p role="status">
                {t("Antwort von Schwarz", "Black replies")} {step + 1}/
                {replies.length} · {replies[step]} ·{" "}
                {t("Jetzt mattsetzen!", "Now give mate!")}
              </p>
            )}
          </>
        )}
      </div>
      <div className="pool-boards">
        {done && sol
          ? render(sol)
          : !done &&
            first &&
            (f === "compare" ? (
              <>
                {render(
                  { ...first, marks: p[0] ? [ring(p[0], "focus")] : [] },
                  canPick && !p.length ? pick : undefined,
                  t("1 · Start", "1 · Start"),
                )}
                {render(
                  second,
                  canPick && p.length === 1 ? pick : undefined,
                  t("2 · Ziel", "2 · Destination"),
                )}
              </>
            ) : (
              render(
                board(memory && hidden ? second : current),
                canPick ? pick : undefined,
              )
            ))}
        {!done && p.length > 0 && !locked && (
          <div className="pool-actions">
            <span className="card-term" aria-live="polite">
              <AnswerText value={p.join(" ")} lang={lang} format={f} />
            </span>
            <button
              aria-label={t("Auswahl zurücksetzen", "Clear selection")}
              onClick={() => set([])}
            >
              <RotateCcw size={17} />
            </button>
            {open && (
              <button className="cta" onClick={() => submit(p.join(" "))}>
                {t("Prüfen", "Check")}
              </button>
            )}
          </div>
        )}
        {done && f === "detect" && repairBoard()}
      </div>
      {done && <CardFeedback id={card.id} lang={lang} />}
    </div>
  );
}
export function Practice({
  lang,
  close,
  training = false,
  initial,
  review = false,
}: {
  lang: Lang;
  close: () => void;
  training?: boolean;
  initial?: Exercise;
  review?: boolean;
}) {
  const t = (de: string, en: string) => (lang === "de" ? de : en);
  const [theme, topic] = useState("Entdecken"),
    [items, deal] = useState<Exercise[]>(() =>
      initial ? [initial] : review ? mistakes() : [],
    ),
    [retry, setRetry] = useState(review),
    [i, next] = useState(0),
    [answer, choose] = useState<string>(),
    [points, score] = useState(0),
    [size, length] = useState(initial ? 1 : 5);
  const capacity = capacityFor(available(theme));
  function start() {
    setRetry(false);
    deal(practiceDraw(theme, size, items));
    next(0);
    choose(undefined);
    score(0);
  }
  const e = items[i];
  const pending = e ? [] : mistakes(theme);
  function repeat() {
    setRetry(true);
    deal(pending);
    choose(undefined);
    next(0);
    score(0);
  }
  return (
    <section className="pool-panel" lang={lang}>
      <div className="pool-actions">
        <strong>
          {retry
            ? t("Fehlerrunde", "Retry mistakes")
            : training
              ? t("Freies Üben", "Free practice")
              : t("Entdeckerrunde", "Discovery round")}
        </strong>
        <button onClick={close}>{t("Schließen", "Close")} ×</button>
      </div>
      {cardMemory.temporary && (
        <p role="status">
          {t(
            "Karten werden nur in diesem Tab gemerkt.",
            "Cards are remembered in this tab only.",
          )}
        </p>
      )}
      {e ? (
        <>
          {retry ? (
            <p aria-live="polite">
              {t("Noch offen", "Remaining")} ·{" "}
              {items.length -
                Number(answer !== undefined && accepts(e, answer))}{" "}
              · {t("Ohne Punkte", "No points")}
            </p>
          ) : (
            <p>
              {i + 1} / {size} · {points}{" "}
              {training ? t("richtig", "correct") : t("Punkte", "points")}
            </p>
          )}
          <Question
            key={retry ? e.family + ":" + points : e.family}
            e={e}
            lang={lang}
            reveal={answer}
            submit={(s) => {
              if (answer !== undefined) return;
              choose(s);
              const right = accepts(e, s);
              cardMemory.record(e.family, right);
              if (!retry && right) score(points + (training ? 1 : (i % 5) + 1));
            }}
          />
          {answer !== undefined && (
            <button
              className="cta"
              onClick={() => {
                choose(undefined);
                if (retry) {
                  deal(
                    accepts(e, answer)
                      ? items.slice(1)
                      : [...items.slice(1), e],
                  );
                  score(points + 1);
                } else next(i + 1);
              }}
            >
              {(
                retry
                  ? items.length === 1 && accepts(e, answer)
                  : i + 1 === size
              )
                ? t("Ergebnis", "Result")
                : t("Weiter", "Next")}{" "}
              <ArrowRight />
            </button>
          )}
        </>
      ) : (
        <>
          {retry && (
            <h2>
              {t(
                "Alle Fehler dieser Runde gelöst!",
                "All mistakes in this round corrected!",
              )}
            </h2>
          )}
          {items.length > 0 && (
            <h2>
              {t("Geschafft!", "Complete!")} {points} /{" "}
              {training ? items.length : items.length * 3}
            </h2>
          )}
          <p>
            {t(
              "Falsche Karten kommen früher wieder, richtige seltener. Du kannst den Kartenverlauf unter „Üben“ löschen.",
              "Missed cards return sooner, correct cards less often. Clear your card history under “Train”.",
            )}
          </p>
          {pending.length > 0 && (
            <button className="retry-cards" onClick={repeat}>
              <RotateCcw aria-hidden="true" />
              {t("Fehler üben", "Retry mistakes")} · {pending.length}
            </button>
          )}
          {capacity < size && (
            <p role="alert">
              {t(
                "Wähle eine kürzere Runde oder ein anderes Thema.",
                "Choose a shorter round or another topic.",
              )}
            </p>
          )}
          <div className="pool-actions">
            <select
              aria-label={t("Thema", "Topic")}
              value={theme}
              onChange={(ev) => topic(ev.target.value)}
            >
              <option value="Entdecken">
                {t("Alle Aufgaben", "All exercises")}
              </option>
              {Array.from({ length: 8 }, (_, i) => (
                <option key={i} value={"M0" + (i + 1)}>
                  M0{i + 1} ·{" "}
                  {
                    (lang === "de"
                      ? [
                          "Brett",
                          "Züge",
                          "König",
                          "Angriff",
                          "Taktik",
                          "Eröffnung",
                          "Endspiel",
                          "Strategie",
                        ]
                      : [
                          "Board",
                          "Moves",
                          "King",
                          "Attack",
                          "Tactics",
                          "Opening",
                          "Endgame",
                          "Strategy",
                        ])[i]
                  }
                </option>
              ))}
              {Object.entries(names).map(([id, n]) => (
                <option key={id} value={id}>
                  {n[lang]}
                </option>
              ))}
            </select>
            <select
              aria-label={t("Aufgaben", "Exercises")}
              value={size}
              onChange={(ev) => length(+ev.target.value)}
            >
              <option>5</option>
              <option>10</option>
            </select>
            <button className="cta" disabled={capacity < size} onClick={start}>
              {t("Runde starten", "Start round")} <ArrowRight />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
