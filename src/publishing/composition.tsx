import { isbnValid } from "./model";
import { Piece } from "../piece";
import { displayedMarks, legend } from "../annotations";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { Diagram } from "../board";
import { roles, originalLook, type Project, type Card } from "../model";
import type { BookPublication } from "./model";
import type { Plan, Page } from "./paginate";
import { margins, fitsSpine, type Geometry } from "./kdp";

export type Sheet = { svg: SVGSVGElement; width: number; height: number };
const palette = Object.fromEntries(
  roles.map((r) => [r, "#202020"]),
) as Project["layout"]["palette"];
// Text on white needs its own contrast rule; diagram colours stay authored.
export function readableInk(color: string) {
  const [r, g, b] = color
    .slice(1)
    .match(/../g)!
    .map((part) => {
      const value = parseInt(part, 16) / 255;
      return value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= 4.5 ? color : "#222222";
}
let context: CanvasRenderingContext2D;
function measure(text: string, size: number, bold = false) {
  context ??= document.createElement("canvas").getContext("2d")!;
  context.font = size + "px " + (bold ? "StudioTitle" : "Studio");
  return context.measureText(text).width;
}
function sheet(
  width: number,
  height: number,
  nodes: ReactNode[],
  mono = false,
): Sheet {
  const xml = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fontFamily="Studio"
      fill="#222222"
    >
      {nodes.map((node, i) => (
        <g key={i}>{node}</g>
      ))}
    </svg>,
  );
  const svg = new DOMParser().parseFromString(
    xml,
    "image/svg+xml",
  ).documentElement;
  if (!(svg instanceof SVGSVGElement)) throw Error("Invalid page graphics");
  for (const el of svg.querySelectorAll("*")) {
    // Print the solid pawn’s decorative glint as an opaque stroke.
    if (el.matches('g[data-piece="p" i] > path[stroke-opacity]'))
      el.removeAttribute("stroke-opacity");
    // Outlines and badges retain the annotation meaning without PDF transparency.
    if (el.hasAttribute("fill-opacity")) {
      el.setAttribute("fill", "none");
      el.removeAttribute("fill-opacity");
    }
    if (mono)
      for (const k of ["fill", "stroke"]) {
        const color = el.getAttribute(k);
        if (color && /^#[a-f0-9]{6}$/i.test(color)) {
          const [r, g, b] = color
            .slice(1)
            .match(/../g)!
            .map((x) => parseInt(x, 16));
          el.setAttribute(
            k,
            "#" +
              Math.round(0.299 * r + 0.587 * g + 0.114 * b)
                .toString(16)
                .padStart(2, "0")
                .repeat(3),
          );
        }
      }
  }
  if (svg.querySelector("[opacity],[stroke-opacity],image"))
    throw Error("Unsupported transparency or raster artwork");
  // Keep compact markup instead of pinning hundreds of board DOM trees.
  const markup = new XMLSerializer().serializeToString(svg);
  return {
    get svg() {
      return new DOMParser().parseFromString(markup, "image/svg+xml")
        .documentElement as unknown as SVGSVGElement;
    },
    width,
    height,
  };
}
function column(
  nodes: ReactNode[],
  x: number,
  top: number,
  w: number,
  bottom: number,
) {
  let y = top;
  function check() {
    if (y > bottom) throw Error("Overflow — shorten copy or change format");
  }
  function text(value: string, size = 13, bold = false, color = "#222222") {
    if (!value) return;
    const max = w * 0.96;
    for (const paragraph of value.split("\n")) {
      let line = "";
      function emit() {
        y += size * 1.25;
        check();
        nodes.push(
          <text
            x={x}
            y={y - size * 0.21}
            fontSize={size}
            fontFamily={bold ? "StudioTitle" : "Studio"}
            fill={color}
          >
            {line}
          </text>,
        );
      }
      for (const word of paragraph.trim().split(/\s+/)) {
        if (measure(word, size, bold) > max)
          throw Error("Unbreakable text exceeds column");
        const next = line ? line + " " + word : word;
        if (measure(next, size, bold) > max) {
          emit();
          line = word;
        } else line = next;
      }
      emit();
    }
    y += 6;
  }
  function rules(limit = Infinity) {
    for (let row = y + 23, i = 0; row < bottom && i < limit; row += 26, i++)
      nodes.push(
        <path d={`M${x} ${row}h${w}`} stroke="#999999" strokeWidth=".7" />,
      );
  }
  return {
    text,
    rules,
    get y() {
      return y;
    },
    advance(n: number) {
      y += n;
      check();
    },
  };
}
function identity(
  b: BookPublication,
  col: ReturnType<typeof column>,
  ink: string,
) {
  const m = b.metadata;
  col.text("ChessClue", 17, true, ink);
  col.advance(32);
  col.text(m.title, 28, true, ink);
  col.text(m.subtitle, 17, false, ink);
  col.text(m.author, 15, true, ink);
  col.text([m.series, m.volume].filter(Boolean).join(" · "), 13, false, ink);
}
export function cover(b: BookPublication, g: Geometry) {
  const nodes: ReactNode[] = [],
    m = b.metadata,
    w = g.wrapWidth * 72,
    h = g.wrapHeight * 72,
    front = 9 + (g.w + g.spine) * 72;
  nodes.push(
    <rect width={w} height={h} fill="#36205d" />,
    <rect x={front} width={w - front} height={h} fill="#56318c" />,
  );
  const right = column(nodes, front + 30, 52, g.w * 72 - 60, h - 58);
  identity(b, right, "white");
  right.advance(20);
  right.text(m.frontCaption, 15, false, "white");
  const size = Math.min(g.w * 45, h - right.y - 78);
  if (size > 50)
    nodes.push(
      <g
        transform={`translate(${front + g.w * 72 - 26 - size} ${h - 65 - size}) scale(${size})`}
      >
        <circle cx=".5" cy=".5" r=".49" fill="#ae8bda" />
        <Piece piece="N" variant="classic" />
      </g>,
    );
  for (let i = 0; i < 8; i++)
    nodes.push(
      <rect
        x={front + 30 + i * 22}
        y={h - 53}
        width="22"
        height="22"
        fill={i % 2 ? "#ffd784" : "#ae8bda"}
      />,
    );
  const left = column(nodes, 39, 52, g.w * 72 - 60, g.barcode.y * 72 - 18);
  left.text(m.backDescription, 15, false, "white");
  left.text(m.learningOutcomes, 14, true, "white");
  const barcode = g.barcode;
  nodes.push(
    <rect
      x={barcode.x * 72}
      y={barcode.y * 72}
      width={barcode.width * 72}
      height={barcode.height * 72}
      fill="white"
    />,
  );
  if (b.spine !== "off") {
    const value =
      b.spine === "title"
        ? m.title
        : [m.title, m.author].filter(Boolean).join(" · ");
    if (!value || !fitsSpine(g, measure(value, 9, true)))
      throw Error(
        "Spine text does not fit. Turn spine off or choose shorter text.",
      );
    nodes.push(
      <text
        transform={`translate(${w / 2 - 3} 30) rotate(90)`}
        fontSize="9"
        fontFamily="StudioTitle"
        fill="white"
      >
        {value}
      </text>,
    );
  }
  return sheet(w, h, nodes);
}
export function interior(
  b: BookPublication,
  p: Project,
  cards: Card[],
  plan: Plan,
  page: Page,
) {
  const { g, refs } = plan,
    { kind, physical, items } = page,
    nodes: ReactNode[] = [],
    lang = b.language,
    de = lang === "de",
    m = b.metadata;
  const margin = margins(g, physical),
    x = margin.left * 72 + 8,
    y = margin.top * 72 + 6,
    width = g.width * 72,
    height = g.height * 72,
    w = width - x - margin.right * 72 - 8,
    bottom = height - margin.bottom * 72 - 28,
    mono = b.ink === "black",
    accent = mono ? "#222222" : readableInk(p.layout.brand);
  const col = column(nodes, x, y, w, bottom);
  if (kind === "title") {
    identity(b, col, accent);
    col.text(m.edition);
    col.text(m.imprint);
    if (m.isbnMode !== "pending" && isbnValid(m.isbn))
      col.text("ISBN " + m.isbn);
  } else if (kind === "guide") {
    col.text(de ? "So geht’s" : "How to practise", 21, true);
    col.text(
      b.plan === "Q1"
        ? b.quizLayout === "turn"
          ? de
            ? "Erst lösen, dann umblättern. Die Aufgabe steht rechts, ihre Lösung auf der Rückseite derselben Buchseite."
            : "Solve first, then turn the page. Each question is on the right; its solution is on the reverse of the same leaf."
          : de
            ? "Decke die rechte Seite ab."
            : "Cover the right page."
        : de
          ? "Die Lösungen findest du im zweiten Teil."
          : "Find the solutions in the second section.",
      16,
    );
    col.text(
      de
        ? "Lies die Frage. Schreibe deine Antwort auf und begründe sie. Vergleiche dann mit der Lösung. Wiederhole unsichere Aufgaben. Das Register zeigt beide Seitenzahlen."
        : "Read the question. Write your answer and explain why. Then check the solution. Retry any puzzles you found difficult. The index lists both page numbers.",
      15,
    );
  } else if (kind === "legend") {
    col.text(de ? "Zeichenerklärung" : "Reading the board", 20, true);
    for (const line of de
      ? [
          "Linie a–h, dann Reihe 1–8. Beachte die Brettdrehung.",
          "Gestrichelter Feldrahmen · Fokus",
          "Auswahlrahmen · Hinweis",
          "Punkt · Erlaubtes Feld",
          "! · Gefahr     Schild · Verteidigung",
          "✓ · Richtig oder Lösung     × · Falsch",
          "Pfeilnummern · Zugfolge",
        ]
      : [
          "Read file a–h then rank 1–8. Check board orientation.",
          "Dashed square outline · Focus",
          "Choice outline · Hint",
          "Dot · Legal square",
          "! · Threat     Shield · Defence",
          "✓ · Correct or solution     × · Incorrect",
          "Numbered arrows · Move order",
        ])
      col.text(line, 15);
  } else if (kind === "notes" || kind === "register") {
    col.text(
      kind === "notes"
        ? de
          ? "Notizen"
          : "Notes"
        : (de ? "Lernprotokoll " : "Practice log ") + (physical - 3),
      19,
      true,
    );
    col.text(
      de
        ? "Aufgabe · Datum · Mein Lösungsweg · Noch einmal üben"
        : "Exercise · Date · My reasoning · Try again",
    );
    col.rules();
  } else if (kind === "index") {
    col.text(de ? "Register" : "Index", 18, true);
    col.text(de ? "Nr. / Aufgabe / Lösung" : "No. / Exercise / Solution");
    const count = b.plan === "Q1" ? 2 : 3,
      rows = Math.ceil(items.length / count);
    items.forEach((i, j) =>
      column(
        nodes,
        x + (Math.floor(j / rows) * w) / count,
        col.y + (j % rows) * 21,
        w / count,
        bottom,
      ).text([i + 1, refs[i].question, refs[i].solution].join("   /   "), 11),
    );
  } else if (kind !== "blank") {
    const back = kind === "solution",
      slot = (bottom - y) / items.length;
    items.forEach((i, j) => {
      const c = cards[i],
        boards = back ? c.back : c.front,
        block = column(nodes, x, y + j * slot, w, y + (j + 1) * slot - 6);
      const q = de ? "Aufgabe" : "Exercise",
        a = de ? "Lösung" : "Solution";
      block.text(
        (back ? a : q) +
          " " +
          (i + 1) +
          "   ·   " +
          (back ? q : a) +
          " → " +
          (back ? refs[i].question : refs[i].solution),
        15,
        true,
        back
          ? mono
            ? "#222222"
            : readableInk(p.layout.palette.correct)
          : accent,
      );
      const copy = (s: string) =>
        s.replace(
          /\[([a-z]+)\|([^\]]+)\]/g,
          (_, r, t) =>
            t +
            " (" +
            (de ? legend[r as keyof typeof legend]?.meaning : r) +
            ")",
        );
      block.text(copy((back ? c.answer : c.question)[lang]), 15, true);
      if (!back && c.learning)
        block.text(
          c.learning.response === "one"
            ? de
              ? "Nenne ein Feld."
              : "Name one square."
            : de
              ? "Nenne alle Felder."
              : "Name all squares.",
        );
      c.options.forEach((o, k) => {
        if (!back || o.correct)
          block.text(String.fromCharCode(65 + k) + ". " + copy(o.text[lang]));
      });
      if (back) {
        if (
          c.learning &&
          c.answer[lang].trim() !== c.learning.accepted.join(", ")
        )
          block.text(c.learning.accepted.join(" · "));
        block.text(copy(c.explanation[lang] || ""));
      }
      c.hints.forEach((h, k) => {
        if (back ? k >= c.visible : k < c.visible)
          block.text((de ? "Tipp · " : "Hint · ") + copy(h[lang]), 12);
      });
      if (boards.length) {
        // Keep 16 pt per square for coordinate-free pairs even at the widest gutter.
        const pair = boards.length === 2 && boards.every((b) => !b.coordinates),
          minimum = pair ? 128 : 175,
          gap = pair && w < 2 * minimum + 10 ? 6 : 10,
          columns =
            (w - gap * (boards.length - 1)) / boards.length >= minimum
              ? boards.length
              : 1,
          rows = Math.ceil(boards.length / columns),
          labelRow = boards.some((board) => board.label) ? 18 : 0,
          reserve = back ? 12 : b.plan === "Q1" ? 40 : 80;
        const size = Math.min(
          (w - gap * (columns - 1)) / columns,
          back ? 320 : 275,
          (y +
            (j + 1) * slot -
            block.y -
            reserve -
            gap * (rows - 1) -
            rows * labelRow) /
            rows,
        );
        if (size < minimum) throw Error("Insufficient diagram space");
        boards.forEach((board, k) => {
          const left =
              x +
              (w - columns * size - (columns - 1) * gap) / 2 +
              (k % columns) * (size + gap),
            top = block.y + Math.floor(k / columns) * (size + gap + labelRow),
            // Same authored action-caption condition as the card renderer.
            caption =
              back &&
              de &&
              board.label &&
              c.front.length === 1 &&
              boards.length === 2 &&
              ["Ziehen", "Schlagen"].includes(board.rule)
                ? board.label + " · " + board.rule
                : board.label,
            chosen =
              back &&
              board.label &&
              board.marks.some((m) => m.role === "correct"),
            coordinateMargin = board.coordinates ? (size * 0.65) / 8.65 : 0;
          nodes.push(
            <g
              aria-label={[
                board.orientation,
                board.fen.split(" ")[0],
                ...(caption ? [caption] : []),
                ...displayedMarks(board, back ? 4 : c.visible).map((m) =>
                  [m.role, m.from, m.to].join(" "),
                ),
              ].join(" · ")}
            >
              {caption && (
                <text
                  x={left + size / 2}
                  y={top + size + 13}
                  textAnchor="middle"
                  fontFamily="StudioTitle"
                  fontSize="12"
                  fill={
                    mono
                      ? "#222222"
                      : readableInk(
                          p.layout.palette[
                            board.label === "A" ? "focus" : "candidate"
                          ],
                        )
                  }
                >
                  {caption}
                </text>
              )}
              {chosen && (
                <rect
                  x={left + coordinateMargin - 2}
                  y={top - 2}
                  width={size - coordinateMargin + 4}
                  height={size - coordinateMargin + 4}
                  fill="none"
                  stroke={mono ? "#222222" : p.layout.palette.correct}
                  strokeWidth="1.8"
                  rx="2"
                  data-book-chosen={board.label}
                />
              )}
              <Diagram
                board={board}
                palette={mono ? palette : p.layout.palette}
                style={
                  mono
                    ? {
                        pieces: p.layout.boardStyle?.pieces ?? "solid",
                        light: "#ffffff",
                        dark: "#bbbbbb",
                      }
                    : (p.layout.boardStyle ?? originalLook)
                }
                stage={back ? 4 : c.visible}
                size={size}
                x={left}
                y={top}
              />
            </g>,
          );
        });
        block.advance(rows * (size + labelRow) + (rows - 1) * gap);
      }
      if (!back) {
        block.advance(6);
        if (block.y > y + (j + 1) * slot - (b.plan === "Q1" ? 28 : 56))
          throw Error("Insufficient writing space");
        block.rules(b.plan === "Q1" ? 1 : Infinity);
      }
    });
  }
  if (page.display)
    nodes.push(
      <text x={x} y={bottom + 21} fontSize="11">
        {page.display}
      </text>,
    );
  return sheet(width, height, nodes, mono);
}
