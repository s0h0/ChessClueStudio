import { a6Face, insertKind, isStory } from "./a6";
import { Scene, sceneNames } from "./Scene";
import { rulesCard } from "./rulesCard";
import { originalOpacity } from "./annotations";
import unicorn from "./assets/unicorn.png?inline";
import {
  PieceGroup,
  matchingDescription,
  longRules,
  cutoutLocation,
} from "./Matching";
import { Artwork, UnicornIcon } from "./illustration";
import { deckCards } from "./order";
import { Surface, Rewards, Wordmark, boardSpace } from "./modern";
import { faChessKnight, faBolt } from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";
import { Diagram, square } from "./board";
import { pieceLabel } from "./language";
import {
  originalLook,
  roles,
  squares,
  type Board,
  type Project,
  type Card,
} from "./model";
// Only describe positions in movement exercises. In recognition exercises
// the name or square of a piece can itself be the answer.
function spokenSquare(board: Board, s: string) {
  if (!board.cutout) return s;
  const file = s.charCodeAt(0) - 97;
  const rank = Number(s[1]) - 1;
  const black = board.orientation === "black";
  return cutoutLocation(black ? 4 - file : file, black ? 4 - rank : rank);
}
function movementDescription(board: Board, stage: number) {
  const pieces = [...(squares(board.fen) ?? "")].flatMap((piece, i) =>
    piece === "."
      ? []
      : [
          pieceLabel(piece) +
            (board.cutout ? " " : " auf ") +
            spokenSquare(board, square(i)) +
            ".",
        ],
  );
  const fields = board.marks.filter(
    (m) => m.shape === "square" && m.stage <= stage,
  );
  for (const [role, label] of [
    ["focus", "Blau markiert"],
    ["candidate", "Gelb markiert"],
  ] as const) {
    const names = fields
      .filter((m) => m.role === role)
      .map((m) => spokenSquare(board, m.from));
    if (names.length)
      pieces.push(
        label +
          (names.length === 1 ? " ist " : " sind ") +
          names.join(", ") +
          ".",
      );
  }
  if (board.cutout)
    pieces.unshift("Brettausschnitt mit fünf Reihen und fünf Linien.");
  for (const m of fields)
    if (m.token)
      pieces.push(
        (m.token === "disc"
          ? "Plättchen"
          : m.token === "star"
            ? "Stern"
            : "Bonbon") +
          (board.cutout ? " " : " auf ") +
          spokenSquare(board, m.from) +
          ".",
      );
  return pieces;
}

let ctx: CanvasRenderingContext2D | null;
export function face(
  c: Card,
  p: Project,
  lang: string,
  deck: string,
  back = false,
  guides = false,
  includeBleed = guides,
) {
  const insert = insertKind(c, lang);
  if (insert) return a6Face(insert, back);
  const {
    width: w,
    height: h,
    safe: s,
    bleed: b,
    font: f,
    theme,
    brand,
    palette,
    logo,
    mascot,
  } = p.layout;
  const W = w + 2 * b,
    H = h + 2 * b,
    left = b + s,
    span = w - 2 * s,
    edition = c.editions.find((e) => e.deck === deck),
    d = p.decks.find((d) => d.id === deck);
  const finalTest = deck.startsWith("mini-") && c.objective === "Abschluss";
  const ink = "#211f37",
    accent =
      theme === "Club"
        ? "#19374a"
        : theme === "Fantasy"
          ? "#644184"
          : back
            ? "#12695f"
            : brand;
  const elements: ReactNode[] = [];
  let y = left,
    overflow = span < 20;
  function add(n: ReactNode) {
    elements.push(<g key={elements.length}>{n}</g>);
  }
  function picture(
    url: string,
    x: number,
    top: number,
    width: number,
    height: number,
  ) {
    add(
      <image
        href={url}
        xlinkHref={url}
        x={x}
        y={top}
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
      />,
    );
  }
  function text(
    value: string,
    size = f,
    color = ink,
    x = left,
    width = span,
    title = false,
    centered = false,
  ) {
    const top = y;
    let pos = x;
    let line: ReactNode[] = [];
    let end = x;
    function flush() {
      if (line.length) {
        const offset = centered ? Math.max(0, (width - (end - x)) / 2) : 0;
        add(
          <g
            data-centered={centered || undefined}
            transform={`translate(${offset} 0)`}
          >
            {line}
          </g>,
        );
      }
      line = [];
      pos = x;
      end = x;
    }
    const leading = centered ? 1.27 : 1.35;
    y += size;
    for (const part of value.split(/(\[[a-z]+\|[^\]]+\])/g)) {
      const match = part.match(/^\[([a-z]+)\|(.+)\]$/);
      const role = match?.[1] as (typeof roles)[number];
      const font =
        title && (!back || !centered || match) ? "StudioTitle" : "Studio";
      for (const word of (match ? match[2] : part).split(/(\s+)/)) {
        if (!word) continue;
        ctx ??= document.createElement("canvas").getContext("2d")!;
        ctx.font = "100px " + font;
        const length = (ctx.measureText(word).width * size) / 100;
        if (length > width) overflow = true;
        if (pos + length > x + width || word.includes("\n")) {
          flush();
          y += size * leading;
        }
        if (!word.trim() && pos === x) continue;
        if (word.trim()) {
          end = pos + length;
          line.push(
            <text
              key={line.length}
              x={pos}
              y={y}
              fontSize={size}
              fontFamily={font}
              fill={
                back && title && role === "solution" && deck.startsWith("mini-")
                  ? palette.correct
                  : palette[role] || color
              }
              textDecoration={
                match && !back && !centered ? "underline" : undefined
              }
            >
              {word}
            </text>,
          );
        }
        pos += length;
      }
    }
    flush();
    const height = y - top;
    y += size * (leading - 1) + 1;
    return height;
  }
  const club = theme === "Club",
    fantasy = theme === "Fantasy";
  const paper = club
    ? "#fcfaf3"
    : fantasy
      ? "#fff6df"
      : back
        ? "#f7f5ff"
        : "#ffffff";
  const tint = club ? "#e6eeed" : fantasy ? "#f5e6bf" : "#efeaff";
  const detail = club ? "#bc904e" : fantasy ? "#d39b46" : "#ac91f6";
  const right = W - left;
  const de = lang === "de";
  const rules = c.kind === "rules";
  const creative = c.kind === "creative";
  const creativeLabel = de ? "Fantasiekarte" : "Imagination";
  const participation = de
    ? "Erzähl oder zeichne deine Idee. Dafür bekommst du 1 Punkt."
    : "Share or draw your idea to earn 1 point.";
  const inspiration = de ? "Eine Idee von vielen" : "One of many ideas";
  const story = isStory(c);
  const side = story
    ? de
      ? "Geschichtenkarte"
      : "Story"
    : rules
      ? back
        ? de
          ? "Punkte und Abschlusstest"
          : "Scoring and final test"
        : de
          ? "Regelkarte"
          : "Rules"
      : creative
        ? back
          ? inspiration
          : creativeLabel
        : back
          ? c.action
            ? de
              ? "WIRKUNG"
              : "EFFECT"
            : de
              ? "LÖSUNG"
              : "SOLUTION"
          : c.action
            ? de
              ? "AKTION"
              : "ACTION"
            : de
              ? "FRAGE"
              : "QUESTION";
  const modern = theme === "Modern";
  const barBottom = left + 5.9;
  if (rules && !story && de) {
    const insert = rulesCard(c, p.layout, d, back);
    if (insert) {
      add(insert.content);
      overflow ||= insert.overflow;
      return finish(insert.description);
    }
  }
  if (modern)
    add(<Surface W={W} H={H} top={barBottom} accent={accent} back={back} />);
  else {
    add(<rect width={W} height={H} fill={paper} />);
    add(<rect width={W} height={barBottom} fill={accent} />);
    if (club) {
      add(
        <rect
          x={b + 1}
          y={b + 1}
          width={w - 2}
          height={h - 2}
          fill="none"
          stroke={detail}
          strokeWidth=".38"
        />,
      );
      add(
        <path
          d={`M0 ${barBottom}H${W}m0 .55H0`}
          stroke={detail}
          strokeWidth=".2"
        />,
      );
    } else {
      add(
        <path
          d={`M0 ${barBottom - 0.6}L${W / 2} ${barBottom + 0.75}L${W} ${barBottom - 0.6}v.7L${W / 2} ${barBottom + 1.45}L0 ${barBottom + 0.1}Z`}
          fill="#e1ae55"
        />,
      );
      for (const x of [b + 1.65, W - b - 1.65])
        add(
          <path
            d={`M${x} ${barBottom + 2}v${H - left - barBottom - 5}m-1 0l1 2 1 -2 -1 -2 -1 2`}
            stroke={detail}
            strokeWidth=".28"
            fill={detail}
          />,
        );
    }
  }
  // All three elements share the centreline within the print-safe title band.
  const icon = mascot ?? (logo ? undefined : unicorn);
  const ratio = Math.min(
    0.68,
    span / ((icon ? 8 : 1) + (logo ? 18 : 23) + 29 + (c.scene ? 11 : 0)),
  );
  const mid = left + 4 * ratio;
  add(
    <g
      data-card-header=""
      transform={`translate(${left} ${mid}) scale(${ratio})`}
    >
      <Wordmark x={0} y={0} mascot={icon} logo={logo} />
      {c.scene && (
        <g transform={`translate(${(span / ratio - 8) / 2} -4) scale(.333)`}>
          <Scene place={c.scene} />
        </g>
      )}
      {!rules && (
        <Rewards
          right={span / ratio}
          y={0}
          points={edition?.practiceStars ?? edition?.points}
          test={finalTest}
          practice={edition?.practiceStars !== undefined}
          action={!!c.action}
        />
      )}
    </g>,
  );
  // Dimensions are millimetres. Keep copy clear of the header trim and
  // give text a narrower measure than diagrams and choice panels.
  const bodyStart = elements.length;
  const inset = 2;
  y = barBottom + 3.1;
  if (rules) {
    text(side, f * 1.15, accent, left, span, true);
    y += 1;
    if (!back && !story && d?.target) {
      text(d.target, f, ink, left, span);
      y += 2;
      add(
        <rect x={left} y={y} width="12" height=".65" rx=".3" fill={detail} />,
      );
      y += 2;
    }
  }
  if (creative) text(side, f * 0.9, accent, left, span, true, true);
  const visual =
    back && c.visual?.type !== "matching" ? c.solutionVisual : c.visual;
  const feature =
    !rules &&
    !visual &&
    !c.front.length &&
    !c.picture &&
    !c.options.length &&
    !back;
  if (feature) {
    const [iw, ih, , , path] = (c.action ? faBolt : faChessKnight).icon;
    const scale = 13 / ih;
    if (modern) {
      add(
        <g transform={`translate(${W / 2} ${y + 11})`}>
          <ellipse
            cx="0"
            cy="10.3"
            rx="9"
            ry="1.15"
            fill="#422262"
            fillOpacity=".11"
          />
          <circle cy=".9" r="10.4" fill="#402356" />
          <circle cy=".42" r="10.4" fill="#b67337" />
          <circle r="10.4" fill="#ffcb64" stroke="#fff1ba" strokeWidth=".33" />
          <circle r="9.45" fill="#ad7239" />
          <circle cy=".22" r="9.13" fill={tint} />
          <path
            d="M-8.6 1A8.8 8.8 0 0 1 6.7 -5.3Q-3 -5 -8.6 1Z"
            fill="#fff"
            fillOpacity=".72"
          />
          <path
            d={String(path)}
            transform={`translate(${(-iw * scale) / 2 + 0.24} ${-6 + 0.1}) scale(${scale})`}
            fill="#301546"
          />
        </g>,
      );
    } else add(<circle cx={W / 2} cy={y + 11} r="10.5" fill={tint} />);
    add(
      <path
        d={String(path)}
        transform={`translate(${W / 2 - (iw * scale) / 2} ${y + 4.5}) scale(${scale})`}
        fill={accent}
      />,
    );
    y += 25;
  }
  text(
    (back ? (creative ? c.explanation : c.answer) : c.question)[lang] || "…",
    f * (feature ? 1.14 : rules ? 0.91 : 1),
    ink,
    left + inset,
    span - 2 * inset,
    !rules,
    !rules,
  );
  y += 1.35;
  if (creative && !back)
    text(
      participation,
      f * 0.9,
      ink,
      left + inset,
      span - 2 * inset,
      false,
      true,
    );
  const boards = back ? c.back : c.front;
  const describeMoves = /^mini-(?:0[3-9]|10)$/.test(deck);
  // A pair of results from a single starting position can name each action.
  const boardLabel = (board: Board) =>
    back &&
    de &&
    board.label &&
    c.front.length === 1 &&
    boards.length === 2 &&
    ["Ziehen", "Schlagen"].includes(board.rule)
      ? board.label + " · " + board.rule
      : board.label;
  const pic = back ? c.reverse : c.picture;
  if (pic) {
    // A companion illustration must leave room for the playable board.
    const pictureHeight =
      creative && back
        ? Math.min(span, 48)
        : boards.length
          ? 20
          : !back && c.options.length
            ? 16
            : 26;
    picture(pic, left, y, span, pictureHeight);
    y += pictureHeight + 2;
  }
  if (visual) {
    const scale = span / 55;
    const rows =
      visual.type === "pieces"
        ? Math.ceil(visual.items.length / (visual.items.length > 3 ? 2 : 1))
        : 0;
    const height = rows ? 13 * rows : visual.type === "matching" ? 38 : 40;
    if (visual.type === "matching") {
      ctx ??= document.createElement("canvas").getContext("2d")!;
      ctx.font = "100px StudioTitle";
      const small =
        visual.mode === "directions" || visual.mode === "footprints";
      const sayings = longRules(visual, lang);
      for (const item of visual.items) {
        const lines = (item.caption[lang] || "").split("\n");
        if (
          lines.length >
            (small || visual.items.length === 5 ? 1 : sayings ? 3 : 2) ||
          lines.some(
            (l) =>
              ctx!.measureText(l).width * 0.0275 >
              (small ? 16.8 : sayings ? 30.5 : 25.5),
          )
        )
          overflow = true;
      }
    }
    if (visual.type === "pieces") {
      ctx ??= document.createElement("canvas").getContext("2d")!;
      ctx.font = "100px StudioTitle";
      if (
        visual.items.some(
          (item) =>
            ctx!.measureText(item.caption[lang] ?? "").width * 0.028 >
            (visual.items.length > 3 ? 14 : 41),
        )
      )
        overflow = true;
    }
    add(
      <g
        data-art={visual.type}
        transform={`translate(${left} ${y}) scale(${scale})`}
      >
        <Artwork
          visual={visual}
          lang={lang}
          style={p.layout.boardStyle}
          back={back}
        />
      </g>,
    );
    y += scale * height + 1;
  }
  const boardY = y,
    tailStart = elements.length;
  const footer = H - left - 4.25;
  let tallest = 0;
  function choices(minHeight = 8, gap = 1.2) {
    c.options.forEach((o, i) => {
      if (
        back &&
        (!o.correct ||
          (!o.image &&
            (c.answer[lang]?.startsWith(o.id + " · ") ||
              c.answer[lang] ===
                "[correct|" + o.id + " · " + o.text[lang] + ".]")))
      )
        return;
      const start = y,
        layer = elements.length;
      const visual = o.image && /^(Bild|Diagram) \d+$/.test(o.text[lang]);
      const labelX = o.pieces ? 8 + 6.4 * o.pieces.length : o.image ? 17 : 9;
      const size = f * 0.88;
      const copyHeight = visual
        ? 0
        : text(
            o.text[lang] || "",
            size,
            back ? palette.correct : ink,
            left + labelX,
            span - labelX - inset,
          );
      // Centre the measured lines, badge and optional picture as one row.
      const height = Math.max(
        minHeight,
        copyHeight + 3,
        visual ? 12 : o.image ? 10 : 0,
      );
      tallest = Math.max(tallest, height);
      const center = start + height / 2;
      const lines = elements.splice(layer);
      if (o.pieces)
        add(
          <g transform={`translate(${left + 7.5} ${center - 3.1})`}>
            <PieceGroup
              pieces={o.pieces}
              style={p.layout.boardStyle ?? originalLook}
              size={6.2}
            />
          </g>,
        );
      if (o.image)
        picture(
          o.image,
          left + 8,
          center - (visual ? 5 : 3.5),
          visual ? span - 10 : 7,
          visual ? 10 : 7,
        );
      if (lines.length)
        add(
          <g
            data-option-copy=""
            transform={`translate(0 ${(height - copyHeight) / 2 - size * 0.12})`}
          >
            {lines}
          </g>,
        );
      y = start + height;
      elements.splice(
        layer,
        0,
        <rect
          key={"option" + i}
          data-option-panel=""
          x={left}
          y={start}
          width={span}
          height={y - start}
          fill={tint}
          rx={club ? 0.4 : 1.7}
        />,
      );
      add(
        <circle
          cx={left + 4.5}
          cy={center}
          r="2.3"
          fill={back ? palette.correct : accent}
        />,
      );
      add(
        <text
          x={left + 4.5}
          y={center + 0.84}
          fontSize="2.35"
          fontFamily="StudioTitle"
          textAnchor="middle"
          fill="white"
        >
          {String.fromCharCode(i + 65)}
        </text>,
      );
      y += visual ? 1 : gap;
    });
  }
  choices();
  const afterChoices = elements.length;
  const choicesBottom = y;
  if (back && !creative && c.explanation[lang]) {
    if (!boards.length && !pic && !visual) {
      y += 2;
      add(<rect x={left} y={y} width="7" height=".65" rx=".3" fill={detail} />);
      y += 2;
    }
    text(c.explanation[lang], f * 0.88, ink, left + inset, span - 2 * inset);
  }
  c.hints.forEach((hint, i) => {
    if (!back && i >= c.visible) return;
    if (back && i < c.visible) return;
    const start = y,
      layer = elements.length;
    y += 1.25;
    text(hint[lang] || "", f * 0.8, "#452963", left + 7, span - 9);
    y = Math.max(y, start + 6.5);
    elements.splice(
      layer,
      0,
      <g
        key={"hint" + i}
        data-print-hint=""
        aria-label={(de ? "Tipp " : "Hint ") + (i + 1)}
      >
        <rect
          x={left}
          y={start}
          width={span}
          height={y - start}
          rx="1.25"
          fill="#efe9fc"
        />
        <g
          transform={`translate(${left + 1.4} ${(start + y) / 2 - 2.15}) scale(.18)`}
        >
          <UnicornIcon />
        </g>
      </g>,
    );
    y += 1.35;
  });
  {
    // Reserve the measured hints first. Only expand plain choices when
    // every line can fit in equal rows without crowding the footer.
    const notesHeight = y - choicesBottom;
    const count = c.options.length;
    const plainChoices =
      !back &&
      count > 1 &&
      !boards.length &&
      !pic &&
      !visual &&
      !c.options.some((o) => o.image);
    if (plainChoices && y < footer) {
      const room = footer - boardY - notesHeight;
      const row = Math.max(tallest, Math.min(11, room / count - 4));
      const gap = Math.min(2.2, room / count - row);
      if (gap >= 1.2) {
        const notes = elements.splice(afterChoices);
        elements.length = tailStart;
        y = boardY;
        choices(row, gap);
        const shift = y - choicesBottom;
        if (notes.length)
          add(<g transform={`translate(0 ${shift})`}>{notes}</g>);
        y += notesHeight;
      }
    }
    if (boards.length) {
      const tail = elements.splice(tailStart);
      const tailHeight = y - boardY;
      const labelRow = boards.some((b) => b.label) ? 5 : 0;
      const labelHeight = labelRow * Math.ceil(boards.length / 2);
      const area = boardSpace(
        span - 1.2,
        footer - y - labelHeight - (tailHeight ? 2 : 1),
        boards.length,
      );
      const { size, columns, gap } = area;
      const pad = Math.max(
        0,
        (footer - y - labelHeight - area.height - (tailHeight ? 2 : 1)) * 0.4,
      );
      boards.forEach((board, i) => {
        const x =
          left +
          (span - columns * size - (columns - 1) * gap) / 2 +
          (i % columns) * (size + gap);
        const top =
          boardY + pad + Math.floor(i / columns) * (size + gap + labelRow);
        const margin = board.coordinates ? (size * 0.65) / 8.65 : 0;
        const grid = size - margin;
        const chosen =
          back && board.label && board.marks.some((m) => m.role === "correct");
        add(
          <g data-board-mm={size.toFixed(2)}>
            {board.label && (
              <text
                x={x + size / 2}
                y={top + size + 4}
                textAnchor="middle"
                fill={board.label === "A" ? palette.focus : palette.candidate}
                fontFamily="StudioTitle"
                fontSize="3.2"
              >
                {boardLabel(board)}
              </text>
            )}
            <rect
              x={x + margin - 0.45}
              y={top + 0.48}
              width={grid + 0.9}
              height={grid + 0.8}
              rx=".85"
              fill="#28134b"
              fillOpacity=".15"
            />
            <rect
              x={x + margin - 0.42}
              y={top - 0.42}
              width={grid + 0.84}
              height={grid + 0.84}
              rx=".56"
              fill="white"
              stroke={chosen ? palette.correct : "#483968"}
              strokeWidth={chosen ? ".95" : ".26"}
            />
            <Diagram
              style={p.layout.boardStyle}
              board={board}
              palette={palette}
              size={size}
              x={x}
              y={top}
              opacity={originalOpacity(c.legacy, board, back, i)}
              stage={back ? 4 : c.visible}
            />
          </g>,
        );
      });
      const offset = area.height + labelHeight + pad + (tailHeight ? 2 : 1);
      if (tail.length) add(<g transform={`translate(0 ${offset})`}>{tail}</g>);
      y += offset;
    }
    // Distribute unused space on sparse cards while keeping the footer fixed.
    if (footer > y) {
      const body = elements.splice(bodyStart);
      add(
        <g
          transform={`translate(0 ${(footer - y) * (plainChoices ? 0.5 : 0.42)})`}
        >
          {body}
        </g>,
      );
    }
    if (y > footer + 0.001) overflow = true;
    const codeColor = d?.color || accent;
    add(
      <path
        d={`M${left} ${footer}h${span - 6}`}
        stroke={accent}
        strokeOpacity=".22"
        strokeWidth=".2"
      />,
    );
    add(
      <rect
        x={left}
        y={footer + 1.18}
        width="2.3"
        height="2.3"
        rx=".7"
        fill={codeColor}
      />,
    );
    y = footer + 0.72;
    text(
      d?.name || "No deck",
      2.25,
      ink,
      left + 3.15,
      span - (deck === "basics" ? 17 : 9),
      true,
    );
    if (y > H - left + 0.55) overflow = true;
    add(
      <g
        transform={`translate(${right - 2} ${footer + 2.2})`}
        data-side={
          rules
            ? "rules"
            : back
              ? creative
                ? "inspiration"
                : "solution"
              : "question"
        }
        aria-label={side}
      >
        <circle r="2" fill={accent} />
        <text
          y={back ? 1.01 : 1.04}
          fontSize={back ? 3.35 : 3.05}
          textAnchor="middle"
          fontFamily="StudioTitle"
          fill="white"
        >
          {rules ? "i" : creative ? "★" : back ? "✓" : "?"}
        </text>
      </g>,
    );
  }
  if (deck === "basics" && edition) {
    const number = deckCards(p, deck).findIndex((item) => item.id === c.id) + 1;
    if (number)
      add(
        <text
          data-sequence={number}
          x={right - 6}
          y={H - left - 1.12}
          fontFamily="StudioTitle"
          fontSize="2.35"
          fill={accent}
          textAnchor="end"
        >
          {String(number).padStart(3, "0")}
        </text>,
      );
  }
  return finish();
  function finish(description?: string) {
    if (guides)
      for (const margin of [b, left])
        add(
          <rect
            x={margin}
            y={margin}
            width={W - 2 * margin}
            height={H - 2 * margin}
            stroke="#db4770"
            strokeDasharray="1 1"
            strokeWidth=".18"
            fill="none"
          />,
        );
    return {
      overflow,
      svg: (
        <svg
          xmlnsXlink="http://www.w3.org/1999/xlink"
          role="img"
          aria-label={back ? "Back" : "Front"}
          aria-description={
            description ??
            [
              side,
              c.scene && sceneNames[c.scene],
              rules && !story && !back && d?.target,
              creative && !back && participation,
              (back ? c.answer : c.question)[lang]?.replace(
                /\[[a-z]+\|([^\]]+)\]/g,
                "$1",
              ),
              visual?.type === "matching" &&
                matchingDescription(visual, lang, back),
              ...(!back ? c.hints.slice(0, c.visible).map((h) => h[lang]) : []),
              ...(back
                ? [c.explanation[lang]]
                : c.options.map((o) => o.id + " " + o.text[lang])),
              ...boards.flatMap((board) => [
                board.label &&
                  (board.cutout
                    ? (de ? "Ausschnitt " : "Detail ") + board.label + "."
                    : de
                      ? `Brett ${boardLabel(board)}, rechts unten ${board.inverted ? "dunkel" : "hell"}.`
                      : `Board ${board.label}, bottom right ${board.inverted ? "dark" : "light"}.`),
                ...(de && describeMoves
                  ? movementDescription(board, back ? 4 : c.visible)
                  : []),
                ...board.marks
                  .filter(
                    (m) =>
                      (m.letter || (describeMoves && !back)) &&
                      m.to &&
                      (back || m.stage <= c.visible),
                  )
                  .map((m) => {
                    if (describeMoves)
                      return (
                        (m.letter || (de ? "Pfeil" : "Arrow")) +
                        " " +
                        (de ? spokenSquare(board, m.from) : m.from) +
                        " – " +
                        (de ? spokenSquare(board, m.to!) : m.to)
                      );
                    const vertical = m.from[0] === m.to![0];
                    const horizontal = m.from[1] === m.to![1];
                    return (
                      m.letter +
                      " " +
                      (de
                        ? vertical
                          ? "senkrecht"
                          : horizontal
                            ? "waagerecht"
                            : "schräg"
                        : vertical
                          ? "vertical"
                          : horizontal
                            ? "horizontal"
                            : "slanted")
                    );
                  }),
              ]),
              finalTest
                ? de
                  ? "Abschlusstest · 1 Treffer"
                  : "Final test · 1 hit"
                : edition?.practiceStars !== undefined
                  ? (de ? "1 Spielpunkt · " : "1 game point · ") +
                    edition.practiceStars +
                    (de
                      ? edition.practiceStars === 1
                        ? " Übungsstern"
                        : " Übungssterne"
                      : edition.practiceStars === 1
                        ? " practice star"
                        : " practice stars")
                  : edition?.points !== undefined
                    ? edition.points +
                      (de
                        ? edition.points === 1
                          ? " Punkt"
                          : " Punkte"
                        : edition.points === 1
                          ? " point"
                          : " points")
                    : "",
            ]
              .filter(Boolean)
              .join(" ")
          }
          viewBox={includeBleed ? `0 0 ${W} ${H}` : `${b} ${b} ${w} ${h}`}
          width={(includeBleed ? W : w) * 4}
          height={(includeBleed ? H : h) * 4}
          fontFamily="Studio"
          xmlns="http://www.w3.org/2000/svg"
        >
          {elements}
        </svg>
      ),
    };
  }
}
export function slot(index: number, cols: number, reverse: boolean) {
  const col = index % cols;
  return [reverse ? cols - 1 - col : col, Math.floor(index / cols)];
}
