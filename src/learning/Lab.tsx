import { legend } from "../annotations";
import { useState } from "react";
import { Chess } from "chess.js";
import { PlayBoard } from "../PlayBoard";
import { germanMoves, colors, diagrams, mateProject, puzzles } from "./decks";
import { face } from "../layout";
import { save } from "../exchange";
import type { Board } from "../model";
const lab = diagrams(),
  mates = mateProject();
const groups = mates.decks.map((d) =>
  mates.cards.filter((c) => c.editions[0].deck === d.id),
);
const source = new Map(puzzles.map((r) => ["lichess-" + r.id, r]));

export function Lab({ lang }: { lang: "de" | "en" }) {
  const de = lang === "de",
    t = (a: string, b: string) => (de ? a : b);
  const [mode, set] = useState(0),
    [index, pick] = useState(0),
    [flip, turn] = useState(false);
  const [hover, point] = useState(""),
    [selected, select] = useState(""),
    [ply, move] = useState(0),
    [hints, show] = useState(0),
    [wrong, miss] = useState(false),
    [revealed, reveal] = useState(false);
  function reset(i: number, m = mode) {
    pick(i);
    set(m);
    point("");
    select("");
    move(0);
    show(0);
    miss(false);
    reveal(false);
    turn(false);
  }

  const c = mode
    ? groups[mode - 1][index]
    : lab.cards[index * 2 + Number(flip)];
  const row = source.get(c.id);
  const board: Board = structuredClone(mode ? c.front[0] : c.back[0]);
  const game = new Chess(mode ? board.fen : undefined);
  for (const uci of row?.solution.slice(0, ply) ?? []) game.move(uci);
  if (row) {
    board.fen = game.fen();
    if (flip)
      board.orientation = board.orientation === "white" ? "black" : "white";
    if (revealed) {
      board.fen = c.front[0].fen;
      board.marks = [...c.back[0].marks];
    }
  }
  const done = !!row && (revealed || ply === row.solution.length);
  if (selected && !done)
    board.marks.push({
      from: selected,
      role: "focus",
      shape: "square",
      stage: 0,
    });
  if (hover)
    board.marks.push({
      from: hover,
      role: "candidate",
      shape: "circle",
      stage: 0,
    });
  function choose(s: string) {
    if (!row) {
      select(s);
      return;
    }
    if (done) return;
    if (
      !selected ||
      game.get(s as Parameters<Chess["get"]>[0])?.color === game.turn()
    ) {
      select(s);
      return;
    }
    const uci = selected + s;
    select("");
    const ok =
      uci === row.solution[ply] ||
      (ply === row.solution.length - 1 &&
        game
          .moves({ verbose: true })
          .some((m) => m.lan === uci && m.san.endsWith("#")));
    if (ok) {
      miss(false);
      show(0);
      if (uci !== row.solution[ply]) {
        game.move(uci);
        setAlternate(game.fen());
      }
      move(Math.min(ply + 2, row.solution.length));
    } else miss(true);
  }
  const [alternate, setAlternate] = useState("");
  if (alternate && done && !revealed) board.fen = alternate;
  const n = mode ? groups[mode - 1].length : lab.cards.length / 2;
  const hintPiece =
    row && !done
      ? game.get(row.solution[ply].slice(0, 2) as Parameters<Chess["get"]>[0])
          ?.type
      : undefined;
  const pieceName =
    hintPiece &&
    {
      p: t("Bauern", "pawn"),
      r: t("Turm", "rook"),
      n: t("Springer", "knight"),
      b: t("Läufer", "bishop"),
      q: t("Dame", "queen"),
      k: t("König", "king"),
    }[hintPiece];
  const positions = [
    ...new Set(
      board.marks
        .filter((m) => m.stage === 4)
        .flatMap((m) => (m.to ? [m.from, m.to] : [m.from])),
    ),
  ];
  return (
    <section className="lab">
      <div className="controls">
        {[
          t("Zeichensprache", "Diagram key"),
          t("Matt in 1", "Mate in 1"),
          t("Matt in 2", "Mate in 2"),
        ].map((label, i) => (
          <button
            key={i}
            aria-pressed={i === mode}
            onClick={() => {
              reset(0, i);
              setAlternate("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === 0 && (
        <details className="legend">
          <summary>{t("Zeichenschlüssel", "Symbol key")}</summary>
          <ul>
            {Object.entries(legend).map(([role, style]) => (
              <li key={role}>
                <strong style={{ color: colors[role as keyof typeof colors] }}>
                  {de ? style.meaning : role}
                </strong>{" "}
                ·{" "}
                {de
                  ? style.cue
                  : (
                      {
                        focus: "inner frame",
                        candidate: "dashed ring",
                        legal: "dot",
                        threat: "dashes and !",
                        defense: "dots and shield",
                        correct: "tick",
                        incorrect: "cross",
                        solution: "number or tick",
                        neutral: "outline",
                      } as Record<string, string>
                    )[role]}
              </li>
            ))}
          </ul>
        </details>
      )}
      <div className="labgrid">
        <svg
          className="demo"
          aria-label={t("Trainingsbrett", "Training board")}
          viewBox="-.72 -.03 8.78 8.78"
        >
          <PlayBoard
            key={c.id + flip}
            board={board}
            lang={lang}
            palette={colors}
            select={choose}
          />
        </svg>
        <div>
          <div aria-live="polite" aria-atomic="true">
            <small>
              {index + 1} / {n} ·{" "}
              {board.orientation === "black"
                ? t("Schwarz unten", "Black below")
                : t("Weiß unten", "White below")}
            </small>
            <h2>{c.question[lang]}</h2>
            {selected && !done && (
              <p>
                {t("Auswahl", "Selected")} · {selected}
              </p>
            )}
          </div>
          {(!mode || revealed) && (
            <ul className="marksText">
              {c.back[0].marks.map((m, i) => {
                const label = {
                  focus: t("Auswahl", "Selection"),
                  candidate: t("Hinweis", "Hint"),
                  threat: t("Gefahr", "Danger"),
                  defense: t("Verteidigung", "Defence"),
                  correct: t("Richtig", "Correct"),
                  incorrect: t("Falsch", "Incorrect"),
                  solution: t("Lösung", "Solution"),
                  neutral: "",
                  legal: "",
                }[m.role];
                const number =
                  m.role === "solution"
                    ? c.back[0].marks
                        .slice(0, i + 1)
                        .filter((x) => x.role === "solution").length
                    : "";
                return (
                  <li key={i}>
                    {label} {number}{" "}
                    {m.shape === "bent" && t("Springer", "Knight")} · {m.from}
                    {m.to && t(" nach ", " to ")}
                    {m.to}
                  </li>
                );
              })}
            </ul>
          )}
          {!mode ? (
            <>
              <p>
                {t(
                  "✓ Richtig · × Falsch · Blau innen = Auswahl · Gelb gestrichelt = Hinweis · ! Gefahr · Schild = Verteidigung · Zahlen = Zugfolge",
                  "✓ Correct · × Incorrect · Blue inner border = choice · Yellow dashes = hint · ! Danger · Shield = defence · Numbers = move order",
                )}
              </p>
              <p>
                {t(
                  "Wähle ein Feld und fokussiere eine Koordinate.",
                  "Select a square and focus a coordinate.",
                )}
              </p>
            </>
          ) : (
            <>
              <p>
                {t(
                  "Wähle Start und Ziel. Die Antwort spielt Clue.",
                  "Pick a piece and destination. Clue plays the reply.",
                )}
              </p>
              <div aria-live="polite">
                {wrong && (
                  <p>
                    {t(
                      "Clue · Versuche einen anderen Weg oder nimm einen Tipp.",
                      "Clue · Try another line or ask for a hint.",
                    )}
                  </p>
                )}
                {done ? (
                  <>
                    <strong>
                      {revealed
                        ? t("Lösung", "Solution")
                        : t("Schachmatt!", "Checkmate!")}
                    </strong>
                    <p>
                      {alternate && !revealed
                        ? t(
                            "Alternatives Matt. Beispiel: ",
                            "Another mate. Example: ",
                          )
                        : ""}
                      {c.answer[lang]}
                    </p>
                    <p>{c.explanation[lang]}</p>
                  </>
                ) : (
                  <>
                    {ply > 0 && (
                      <p>
                        {t("Clue antwortet mit ", "Clue replies with ")}
                        {de
                          ? germanMoves(game.history()[1])
                          : game.history()[1]}
                        . {t("Finde das Matt.", "Find mate.")}
                      </p>
                    )}
                    {hints >= 1 && (
                      <p>
                        {t(
                          "Prüfe die Züge dieser Figur: " + pieceName + ".",
                          "Look at moves by this piece: " + pieceName + ".",
                        )}
                      </p>
                    )}
                    {hints >= 2 && (
                      <p>
                        {mode === 2 && !ply
                          ? t(
                              "Erzwinge mit einem Schach die einzige Antwort.",
                              "Force the only reply with a check.",
                            )
                          : t(
                              "Prüfe Fluchtfelder, Schlagen und Blocken.",
                              "Check escape squares, captures and blocks.",
                            )}
                      </p>
                    )}
                  </>
                )}
              </div>
              <div className="controls">
                {!done && (
                  <>
                    <button
                      disabled={hints >= 2}
                      onClick={() => show(hints + 1)}
                    >
                      {t("Hinweis", "Hint")} {hints}/2
                    </button>
                    <button
                      onClick={() => {
                        miss(false);
                        reveal(true);
                      }}
                    >
                      {t("Auflösen", "Reveal")}
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    reset(index);
                    setAlternate("");
                  }}
                >
                  {t("Neu versuchen", "Retry")}
                </button>
              </div>
              <a href={c.source} target="_blank" rel="noreferrer">
                Lichess · CC0 · {row?.id}
              </a>
            </>
          )}
          <div className="controls">
            {positions.map((s) => (
              <button
                key={s}
                onFocus={() => point(s)}
                onBlur={() => point("")}
                onMouseEnter={() => point(s)}
                onMouseLeave={() => point("")}
                onClick={() => point(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="controls">
            <button onClick={() => turn(!flip)}>
              {t("Brett drehen", "Flip board")}
            </button>
            <button
              className="cta"
              onClick={() => {
                reset((index + 1) % n);
                setAlternate("");
              }}
            >
              {t("Nächste Karte", "Next card")}
            </button>
          </div>
          {(!mode || done) && (
            <details>
              <summary>{t("Druckvorschau", "Print preview")}</summary>
              <div style={{ maxWidth: 245 }}>
                {
                  face(
                    mode && flip
                      ? {
                          ...c,
                          back: [
                            { ...c.back[0], orientation: board.orientation },
                          ],
                        }
                      : c,
                    mode ? mates : lab,
                    lang,
                    c.editions[0].deck,
                    true,
                    true,
                  ).svg
                }
              </div>
            </details>
          )}
          <button
            onClick={() =>
              save(
                new Blob([JSON.stringify(mode ? mates : lab)], {
                  type: "application/json",
                }),
                mode ? "Mate.json" : "Diagrams.json",
              )
            }
          >
            {t("Studio-Projekt herunterladen", "Download Studio project")}
          </button>
        </div>
      </div>
    </section>
  );
}
