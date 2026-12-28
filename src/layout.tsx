import { Artwork, UnicornIcon } from "./illustration";
import { deckCards } from "./order";
import { Surface, Rewards, Wordmark, boardSpace } from "./modern";
import { faChessKnight, faBolt } from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";
import { Diagram } from "./board";
import { roles, type Project, type Card } from "./model";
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
    const leading = centered ? 1.19 : 1.35;
    y += size;
    for (const part of value.split(/(\[[a-z]+\|[^\]]+\])/g)) {
      const match = part.match(/^\[([a-z]+)\|(.+)\]$/);
      const role = match?.[1] as (typeof roles)[number];
      for (const word of (match ? match[2] : part).split(/(\s+)/)) {
        if (!word) continue;
        ctx ??= document.createElement("canvas").getContext("2d")!;
        ctx.font = title ? "100px StudioTitle" : "100px Studio";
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
              fontFamily={title ? "StudioTitle" : "Studio"}
              fill={palette[role] || color}
              textDecoration={match ? "underline" : undefined}
            >
              {word}
            </text>,
          );
        }
        pos += length;
      }
    }
    flush();
    y += size * (leading - 1) + 1;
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
  const side = back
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
  if (modern) {
    add(<Surface W={W} H={H} top={left + 5.55} accent={accent} back={back} />);
    // Keep brand scale identical on every card, including a five-bulb edition.
    const scoreWidth = 3 + 5 * 5;
    const wordWidth = (mascot || !logo ? 8 : 1) + (logo ? 18 : 23);
    const ratio = Math.min(0.68, span / (wordWidth + scoreWidth + 1));
    add(
      <g transform={`translate(${left} ${left + 2.88}) scale(${ratio})`}>
        {!mascot && !logo && (
          <g transform="translate(0 -3.55) scale(.285)">
            <UnicornIcon />
          </g>
        )}
        <Wordmark
          x={mascot ? 0.8 : logo ? 0 : 8}
          y={0}
          mascot={mascot}
          logo={logo}
        />
        <Rewards
          right={span / ratio - 0.65}
          y={0}
          points={edition?.points}
          action={!!c.action}
        />
      </g>,
    );
    y = left + 7.25;
  } else {
    add(<rect width={W} height={H} fill={paper} />);
    if (club) {
      add(
        <rect
          x={b + 1}
          y={b + 1}
          width={w - 2}
          height={h - 2}
          fill="none"
          stroke={accent}
          strokeWidth=".45"
        />,
      );
      add(
        <path
          d={`M${left} ${left + 6}h${span}m0 .8h-${span}`}
          stroke={detail}
          strokeWidth=".22"
        />,
      );
    } else {
      add(<rect width={W} height={left + 6} fill={accent} />);
      if (fantasy) {
        add(
          <path
            d={`M0 ${left + 5}H${W}v1L${W / 2} ${left + 8}L0 ${left + 6}Z`}
            fill={detail}
          />,
        );
        for (const x of [b + 1.6, W - b - 1.6])
          add(
            <path
              d={`M${x} ${left + 10}v${H - left * 2 - 15}m-1 0l1 2 1 -2 -1 -2 -1 2`}
              stroke={detail}
              strokeWidth=".28"
              fill={detail}
            />,
          );
      }
    }
    add(
      <rect
        x={left}
        y={left}
        width="1.25"
        height="3.9"
        rx=".55"
        fill={d?.color || ink}
        stroke={club ? accent : paper}
        strokeWidth=".25"
      />,
    );
    text(
      d?.name || "No deck",
      2.85,
      club ? accent : "#ffffff",
      left + 2.6,
      span - 17,
      true,
    );
    if (y > left + 6) overflow = true;
    add(
      <rect
        x={right - 13}
        y={left}
        width="13"
        height="4.9"
        rx={club ? 0.4 : 2.45}
        fill={club ? accent : paper}
      />,
    );
    add(
      <text
        x={right - 6.5}
        y={left + 3.45}
        fontFamily="StudioTitle"
        fontSize="2.55"
        textAnchor="middle"
        fill={club ? paper : accent}
      >
        {c.action
          ? "ACT"
          : (edition?.points ?? "?") +
            (de ? " Pkt" : edition?.points === 1 ? " pt" : " pts")}
      </text>,
    );
    y = left + 10;
    text(side, 2.2, accent, left, span, true);
  }
  const visual = back ? c.solutionVisual : c.visual;
  const feature =
    !visual && !c.front.length && !c.picture && !c.options.length && !back;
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
    (back ? c.answer : c.question)[lang] || "…",
    f * (feature ? 1.38 : 1.15),
    ink,
    left,
    span,
    true,
    modern,
  );
  y += 1;
  const pic = back ? c.reverse : c.picture;
  if (pic) {
    picture(pic, left, y, span, 26);
    y += 28;
  }
  if (visual) {
    const scale = span / 55;
    const rows =
      visual.type === "pieces"
        ? Math.ceil(visual.items.length / (visual.items.length > 3 ? 2 : 1))
        : 0;
    const height = rows ? 13 * rows : 40;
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
  const boards = back ? c.back : c.front;
  const boardY = y,
    tailStart = elements.length;
  c.options.forEach((o, i) => {
    if (back && !o.correct) return;
    const start = y,
      layer = elements.length;
    y += 1;
    const visual = o.image && /^(Bild|Diagram) \d+$/.test(o.text[lang]);
    if (o.image)
      picture(o.image, left + 8, y, visual ? span - 9 : 8, visual ? 10 : 7);
    const inset = o.image ? 17 : 9;
    if (!visual)
      text(o.text[lang] || "", f * 0.94, ink, left + inset, span - inset - 1);
    y = Math.max(y, start + (visual ? 12 : o.image ? 9 : 7.7));
    elements.splice(
      layer,
      0,
      <rect
        key={"option" + i}
        x={left}
        y={start}
        width={span}
        height={y - start}
        fill={tint}
        rx={club ? 0.4 : 1.7}
      />,
    );
    add(<circle cx={left + 4} cy={start + 3.75} r="2.45" fill={accent} />);
    add(
      <text
        x={left + 4}
        y={start + 4.6}
        fontSize="2.35"
        fontFamily="StudioTitle"
        textAnchor="middle"
        fill="white"
      >
        {String.fromCharCode(i + 65)}
      </text>,
    );
    y += 1.2;
  });
  if (back && c.explanation[lang]) {
    if (!boards.length && !pic && !visual) {
      y += 2;
      add(<rect x={left} y={y} width="7" height=".65" rx=".3" fill={detail} />);
      y += 2;
    }
    text(c.explanation[lang], f * 0.94);
  }
  c.hints.forEach((hint, i) => {
    if (!back && i >= c.visible) return;
    if (modern && back && i < c.visible) return;
    const start = y,
      layer = elements.length;
    y += 0.58;
    text(hint[lang] || "", f * 0.82, "#452963", left + 6, span - 7);
    y = Math.max(y, start + 5.5);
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
        <g transform={`translate(${left + 0.8} ${start + 0.55}) scale(.18)`}>
          <UnicornIcon />
        </g>
      </g>,
    );
    y += 1.35;
  });
  if (modern) {
    const footer = H - left - 4.25;
    if (boards.length) {
      const tail = elements.splice(tailStart);
      const tailHeight = y - boardY;
      const area = boardSpace(
        span - 1.2,
        footer - y - (tailHeight ? 2 : 1),
        boards.length,
      );
      const { size, columns, gap } = area;
      const pad = Math.max(
        0,
        (footer - y - area.height - (tailHeight ? 2 : 1)) * 0.4,
      );
      boards.forEach((board, i) => {
        const x =
          left +
          (span - columns * size - (columns - 1) * gap) / 2 +
          (i % columns) * (size + gap);
        const top = boardY + pad + Math.floor(i / columns) * (size + gap);
        const margin = board.coordinates ? (size * 0.65) / 8.65 : 0;
        const grid = size - margin;
        add(
          <g data-board-mm={size.toFixed(2)}>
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
              stroke="#483968"
              strokeWidth=".26"
            />
            <Diagram
              style={p.layout.boardStyle}
              board={board}
              palette={palette}
              size={size}
              x={x}
              y={top}
              stage={back ? 4 : c.visible}
            />
          </g>,
        );
      });
      const offset = area.height + pad + (tailHeight ? 2 : 1);
      if (tail.length) add(<g transform={`translate(0 ${offset})`}>{tail}</g>);
      y += offset;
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
        data-side={back ? "solution" : "question"}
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
          {back ? "✓" : "?"}
        </text>
      </g>,
    );
  } else {
    if (boards.length) {
      const tail = elements.splice(tailStart);
      const cols = boards.length > 1 ? 2 : 1,
        rows = Math.ceil(boards.length / cols);
      const available = H - left - 5.7 - y;
      const sz = Math.max(
        15,
        Math.min(
          cols === 1 ? (back ? 32 : 38) : 25,
          (span - 2) / cols,
          available / rows - 1,
        ),
      );
      boards.forEach((board, i) =>
        add(
          <Diagram
            style={p.layout.boardStyle}
            board={board}
            palette={palette}
            key={i}
            size={sz}
            x={left + (span - cols * sz - cols + 1) / 2 + (i % cols) * (sz + 1)}
            y={boardY + Math.floor(i / cols) * (sz + 1)}
            stage={back ? 4 : c.visible}
          />,
        ),
      );
      const offset = rows * (sz + 1);
      if (tail.length) add(<g transform={`translate(0 ${offset})`}>{tail}</g>);
      y += offset;
    }
    if (y > H - left - 5.7 + 0.001) overflow = true;
    add(
      <path
        d={`M${left} ${H - left - 5.7}h${span}`}
        stroke={d?.color || ink}
        strokeWidth=".25"
      />,
    );
    if (logo) picture(logo, left, H - left - 5, 11, 5);
    else
      add(
        <text
          x={left}
          y={H - left - 0.5}
          fontSize="2.5"
          fontFamily="StudioTitle"
          fill={accent}
        >
          ChessClue
        </text>,
      );
    if (mascot) picture(mascot, left + span - 4, H - left - 5, 4, 5);
    if (!mascot) {
      if (fantasy)
        for (const x of [right - 8, right - 4.5, right - 1])
          add(
            <path
              d={`M${x} ${H - left - 4}l1 1.8 -1 1.8 -1 -1.8Z`}
              fill={detail}
            />,
          );
      else
        for (let i = 0; i < 10; i += 2)
          add(
            <rect
              x={right - 8 + (i % 5) * 1.6}
              y={H - left - 3.8 + Math.floor(i / 5) * 1.6}
              width="1.6"
              height="1.6"
              fill={accent}
            />,
          );
    }
  }
  if (deck === "basics" && edition) {
    const number = deckCards(p, deck).findIndex((item) => item.id === c.id) + 1;
    if (number)
      add(
        <text
          data-sequence={number}
          x={modern ? right - 6 : W / 2}
          y={H - left - (modern ? 1.12 : 1.55)}
          fontFamily="StudioTitle"
          fontSize="2.35"
          fill={accent}
          textAnchor={modern ? "end" : "middle"}
        >
          {String(number).padStart(3, "0")}
        </text>,
      );
  }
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
        aria-description={[
          side,
          edition?.points ? edition.points + (de ? " Punkte" : " points") : "",
        ].join(" ")}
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
export function slot(index: number, cols: number, reverse: boolean) {
  const col = index % cols;
  return [reverse ? cols - 1 - col : col, Math.floor(index / cols)];
}
