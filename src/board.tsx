import { displayedMarks, legend } from "./annotations";
import {
  squares,
  originalLook,
  type Board,
  type Project,
  type Appearance,
} from "./model";
import { Piece } from "./piece";
export const files = "abcdefgh";
export function square(i: number) {
  return files[i % 8] + (8 - Math.floor(i / 8));
}
export function center(s: string, black = false) {
  const x = files.indexOf(s[0]) + 0.5,
    y = 8.5 - Number(s[1]);
  return black ? [8 - x, 8 - y] : [x, y];
}
export function line(
  from: string,
  to: string,
  black: boolean,
  bent: boolean,
  route = false,
  occupiedTarget = false,
) {
  const [x, y] = center(from, black),
    [u, v] = center(to, black);
  const turn = Math.abs(x - u) > Math.abs(y - v) ? [u, y] : [x, v];
  const [a, b] = bent ? turn : [x, y];
  // Keep the centreline for geometry checks. Shorten visible shafts at both pieces.
  const dx = bent ? turn[0] - x : u - x,
    dy = bent ? turn[1] - y : v - y;
  const first = Math.hypot(dx, dy) || 1,
    last = Math.hypot(u - a, v - b) || 1;
  const ux = (u - a) / last,
    uy = (v - b) / last;
  const short = (route || occupiedTarget) && !bent && last === 1;
  const start = short ? 0.09 : 0.29;
  const end = route ? 0.08 : occupiedTarget ? 0.46 : 0.24;
  const tip = [u - end * ux, v - end * uy];
  const shaft =
    "M" +
    (x + (start * dx) / first) +
    " " +
    (y + (start * dy) / first) +
    (bent ? " L" + turn.join(" ") : "") +
    " L" +
    (tip[0] - 0.2 * ux) +
    " " +
    (tip[1] - 0.2 * uy);
  return {
    tip,
    short,
    shaft,
    path:
      "M" +
      x +
      " " +
      y +
      (bent ? " L" + turn.join(" ") : "") +
      " L" +
      u +
      " " +
      v,
    angle: (Math.atan2(v - b, u - a) * 180) / Math.PI,
    u,
    v,
  };
}
export function Diagram({
  board: b,
  palette,
  style = originalLook,
  stage = 4,
  opacity = {},
  x = 0,
  y = 0,
  size = 8,
  select,
  externalCoordinates = false,
  accessible,
}: {
  board: Board;
  palette: Project["layout"]["palette"];
  style?: Appearance;
  stage?: number;
  opacity?: Record<string, number>;
  x?: number;
  y?: number;
  size?: number;
  select?: (s: string) => void;
  externalCoordinates?: boolean;
  accessible?: {
    label: (s: string, p: string) => string;
    active: string;
    focus: (s: string) => void;
  };
}) {
  const black = b.orientation === "black",
    cells = squares(b.fen) || ".".repeat(64);
  const side = b.cutout ?? 8;
  const left = black ? 8 - side : 0;
  const top = black ? 0 : 8 - side;
  const visible = (s: string) => !b.cutout || /^[a-e][1-5]$/.test(s);
  const margins = b.coordinates && !select ? 0.65 : 0;
  const marks = displayedMarks(b, stage).filter(
    (m) => visible(m.from) && (!m.to || visible(m.to)),
  );
  const counting = b.kind === "teaching" && b.counting;
  // On teaching diagrams with a highlighted start, keep the tip clear of
  // the piece on the destination, including the last leg of a knight move.
  const showMove =
    b.kind === "teaching" &&
    marks.some((m) => m.role === "focus" && m.shape === "square");
  const arrows = marks.filter((m) => m.role === "solution" && m.to);
  // Preserve ordinary move numbering for non-orthogonal paths.
  const steps =
    counting === "steps" &&
    arrows.length > 0 &&
    arrows.every(
      (m) =>
        m.shape === "arrow" &&
        (m.from[0] === m.to![0] || m.from[1] === m.to![1]),
    );

  const counted: string[] = [];
  if (counting === "fields") {
    for (const m of marks)
      if (m.shape === "square" && m.role === "focus") counted.push(m.from);
  } else if (steps) {
    // Enumerate each visited square in board coordinates, independent of view.
    for (const m of marks) {
      if (!m.to || m.shape !== "arrow" || m.role !== "solution") continue;
      const start = files.indexOf(m.from[0]),
        rank = Number(m.from[1]);
      const dx = files.indexOf(m.to[0]) - start,
        dy = Number(m.to[1]) - rank;

      for (let i = 1; i <= Math.abs(dx || dy); i++)
        counted.push(
          files[start + i * Math.sign(dx)] + (rank + i * Math.sign(dy)),
        );
    }
  }
  return (
    <g
      data-cutout={b.cutout}
      transform={`translate(${x} ${y}) scale(${size / (side + margins)}) translate(${margins - left} ${-top})`}
    >
      {[...cells].map((p, i) => {
        if (!visible(square(i))) return null;
        const s = square(i),
          [u, v] = center(s, black),
          dark = (i + Math.floor(i / 8) + (b.inverted ? 1 : 0)) % 2;
        return (
          <g key={s} transform={`translate(${u - 0.5} ${v - 0.5})`}>
            <rect width="1" height="1" fill={dark ? style.dark : style.light} />
            {(margins > 0 || externalCoordinates) && u === 0.5 && (
              <text
                x="-.38"
                y=".66"
                fontSize=".5"
                fill="#222438"
                textAnchor="middle"
              >
                {s[1]}
              </text>
            )}
            {(margins > 0 || externalCoordinates) && v === 7.5 && (
              <text
                x=".5"
                y="1.59"
                fontSize=".5"
                fill="#222438"
                textAnchor="middle"
              >
                {s[0]}
              </text>
            )}
            {b.coordinates && select && !externalCoordinates && (
              <text x=".03" y=".19" fontSize=".18" fill="#192b30">
                {s}
              </text>
            )}
          </g>
        );
      })}
      {counted.map((s, i) => {
        const [x, y] = center(s, black);
        const target =
          steps && marks.some((m) => m.from === s && m.role === "correct");
        return (
          <g key={i} data-count-square={s} transform={`translate(${x} ${y})`}>
            {!target && (
              <rect
                x="-.41"
                y="-.41"
                width=".82"
                height=".82"
                rx=".06"
                fill="none"
                stroke={palette.focus}
                strokeWidth=".065"
                strokeLinecap="round"
                strokeDasharray=".01 .145"
              />
            )}
          </g>
        );
      })}
      {marks.map((m, i) => {
        if (counting === "fields" && m.shape === "square" && m.role === "focus")
          return null;
        const [a, d] = center(m.from, black),
          c = palette[m.role],
          occupiedTarget =
            showMove &&
            m.role === "solution" &&
            !!m.to &&
            cells[(8 - Number(m.to[1])) * 8 + files.indexOf(m.to[0])] !== ".",
          l = line(
            m.from,
            m.to || m.from,
            black,
            m.shape === "bent",
            steps || (!!b.cutout && m.role === "focus"),
            occupiedTarget,
          );
        // Label choices that leave the same occupied square beyond the tips.
        const endLabel =
          m.letter &&
          marks.some(
            (other, j) => j !== i && other.letter && m.from === other.from,
          );
        // Separate shafts that share a knight leg or retrace a previous line.
        const paired =
          m.to &&
          marks.some(
            (other, j) =>
              j !== i &&
              other.to &&
              ((other.from === m.to && other.to === m.from) ||
                (m.shape === "bent" &&
                  other.shape === "bent" &&
                  m.from === other.from)),
          );
        const offset =
          paired && m.to
            ? m.shape === "bent"
              ? Math.sign(l.u - a) * 0.085
              : 0.085
            : 0;
        const shift = offset
          ? m.shape === "bent"
            ? `translate(${offset} ${offset})`
            : `translate(${-offset * Math.sin((l.angle * Math.PI) / 180)} ${offset * Math.cos((l.angle * Math.PI) / 180)})`
          : undefined;
        return (
          <g
            key={i}
            transform={shift}
            data-role={m.role}
            data-stage={m.stage}
            data-from={m.from}
            data-to={m.to}
          >
            {!(accessible && select) && (
              <title>{[m.role, m.from, m.to].join(" ")}</title>
            )}
            {m.to ? (
              <>
                <path
                  d={l.shaft}
                  fill="none"
                  stroke="white"
                  strokeWidth=".16"
                  strokeLinejoin="round"
                />
                <path
                  d={l.shaft}
                  fill="none"
                  stroke={c}
                  strokeWidth=".1"
                  strokeLinejoin="round"
                  strokeDasharray={
                    m.letter && m.role === "neutral"
                      ? ".1 .13"
                      : legend[m.role].dash
                  }
                />
                <path
                  d={
                    l.short
                      ? "M0 0 L-.26 -.16 L-.26 .16Z"
                      : "M0 0 L-.32 -.19 L-.32 .19Z"
                  }
                  fill={c}
                  stroke="white"
                  strokeWidth=".025"
                  transform={`translate(${l.tip.join(" ")}) rotate(${l.angle})`}
                />
              </>
            ) : m.shape === "square" && m.role === "candidate" ? (
              <g transform={`translate(${a - 0.41} ${d - 0.41})`}>
                <rect
                  width=".82"
                  height=".82"
                  fill="none"
                  stroke="#483105"
                  strokeWidth=".135"
                />
                <rect
                  width=".82"
                  height=".82"
                  fill="none"
                  stroke="#ffda38"
                  strokeWidth=".085"
                />
              </g>
            ) : m.role === "candidate" ? (
              <g>
                <circle
                  cx={a}
                  cy={d}
                  r=".39"
                  fill="none"
                  stroke="#483105"
                  strokeWidth=".12"
                  strokeDasharray=".22 .09"
                />
                <circle
                  cx={a}
                  cy={d}
                  r=".39"
                  fill="none"
                  stroke="#ffda38"
                  strokeWidth=".065"
                  strokeDasharray=".22 .09"
                />
              </g>
            ) : m.shape === "circle" ? (
              <circle
                cx={a}
                cy={d}
                r=".43"
                stroke={c}
                strokeWidth=".09"
                strokeDasharray={legend[m.role].dash}
                fill={c}
                fillOpacity=".1"
              />
            ) : (
              <rect
                x={a - (m.role === "focus" ? 0.415 : 0.46)}
                y={d - (m.role === "focus" ? 0.415 : 0.46)}
                width={m.role === "focus" ? ".83" : ".92"}
                height={m.role === "focus" ? ".83" : ".92"}
                stroke={c}
                strokeWidth=".08"
                strokeDasharray={
                  m.role === "focus" ? ".13 .0775" : legend[m.role].dash
                }
                fill={m.role === "focus" ? "none" : c}
                fillOpacity=".1"
              />
            )}
            {m.token && (
              <g
                transform={`translate(${a} ${d})`}
                data-token={m.token}
                strokeWidth=".038"
                strokeLinejoin="round"
              >
                {m.token === "disc" ? (
                  <g fill="#efa438" stroke="#49283f">
                    <rect x="-.29" y="-.27" width=".58" height=".58" rx=".08" />
                    <path d="M-.2 -.12H.2M-.2 .03H.2M-.2 .18H.2" />
                  </g>
                ) : m.token === "star" ? (
                  <path
                    fill="#ffce34"
                    stroke="#632b32"
                    d="M0 -.35L.1 -.12 .35 -.1 .16 .07 .21 .32 0 .19 -.21 .32 -.16 .07 -.35 -.1 -.1 -.12Z"
                  />
                ) : (
                  <g transform="rotate(-25)" stroke="#521445">
                    <path
                      d="M0 0L-.32 -.17V.17Z M0 0L.32 -.17V.17Z"
                      fill="#ffb02c"
                    />
                    <circle r=".208" fill="#e52b74" />
                    <path
                      d="M-.14 -.12Q.04 -.12 .09 .16M-.02 -.18Q.12 -.15 .17 .02"
                      stroke="#fff"
                      strokeWidth=".065"
                      fill="none"
                    />
                  </g>
                )}
              </g>
            )}
            {m.letter && m.to && (
              <g
                transform={`translate(${endLabel ? l.u + 0.44 * Math.cos((l.angle * Math.PI) / 180) : a} ${endLabel ? l.v + 0.44 * Math.sin((l.angle * Math.PI) / 180) : d})`}
              >
                {endLabel ? (
                  <rect
                    x="-.38"
                    y="-.38"
                    width=".76"
                    height=".76"
                    rx=".06"
                    fill="white"
                    stroke={c}
                    strokeWidth=".055"
                  />
                ) : (
                  <circle r=".39" fill="white" stroke={c} strokeWidth=".055" />
                )}
                <text
                  x="-.18"
                  y=".17"
                  fontFamily="StudioTitle"
                  fontSize=".48"
                  fill="#211f37"
                >
                  {m.letter}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {[...cells].map((p, i) => {
        if (p === "." || !visible(square(i))) return null;
        const [u, v] = center(square(i), black);
        return (
          <g
            key={"piece" + i}
            opacity={opacity[square(i)]}
            transform={`translate(${u - 0.5} ${v - 0.5})`}
          >
            <Piece piece={p} variant={style.pieces} editor={!!select} />
          </g>
        );
      })}
      {marks.map((m, i) => {
        if (steps && m.role === "correct") {
          const [x, y] = center(m.from, black);
          const [fromX, fromY] = center(arrows[arrows.length - 1].from, black);
          // Keep the check clear of the incoming tip.
          const checkX = x + (fromX > x ? -0.24 : 0.24);
          const checkY = y + (fromY > y ? -0.24 : 0.24);
          return (
            <path
              key={"check" + i}
              data-count-check={m.from}
              transform={`translate(${checkX} ${checkY})`}
              d="M-.135 0 L-.045 .095 L.135 -.115"
              stroke={palette.correct}
              strokeWidth=".078"
              strokeLinecap="round"
              fill="none"
            />
          );
        }
        // Only playable moves have sequence numbers. Teaching diagrams stay unnumbered.
        if (b.kind === "teaching" && m.role === "solution" && m.to) return null;
        const arrow = !!m.to;
        const order = marks
          .slice(0, i + 1)
          .filter((x) => x.to && x.role === "solution").length;
        const symbol =
          m.role === "solution"
            ? arrow
              ? String(order)
              : "✓"
            : legend[m.role].badge;
        if (!symbol) return null;
        const [u, v] = center(m.to || m.from, black);
        const slot = marks
          .slice(0, i)
          .filter((x) => (x.to || x.from) === (m.to || m.from)).length;
        return (
          <g
            key={"badge" + i}
            transform={`translate(${u + (slot % 2 ? 0.31 : -0.31)} ${v + (slot % 4 >= 2 ? 0.31 : -0.31)})`}
            aria-hidden="true"
          >
            <circle
              r=".205"
              fill={palette[m.role]}
              stroke="white"
              strokeWidth=".034"
            />
            {symbol === "dot" ? (
              <circle r=".08" fill="white" />
            ) : symbol === "shield" ? (
              <path
                fill="white"
                d="M-.11 -.1 L0 -.14 L.11 -.1 V0 Q.1 .08 0 .14 Q-.1 .08 -.11 0Z"
              />
            ) : symbol === "✓" || symbol === "×" ? (
              <path
                fill="none"
                stroke="white"
                strokeWidth=".057"
                d={
                  symbol === "✓"
                    ? "M-.115 0 L-.035 .085 L.115 -.09"
                    : "M-.09 -.09 L.09 .09 M-.09 .09 L.09 -.09"
                }
              />
            ) : (
              <text
                x="0"
                y=".1"
                fontFamily="StudioTitle"
                fontSize=".29"
                fill="white"
                textAnchor="middle"
              >
                {symbol}
              </text>
            )}
          </g>
        );
      })}
      {select &&
        Array.from({ length: 64 }, (_, i) => {
          if (!visible(square(i))) return null;
          const s = square(i),
            [a, d] = center(s, black);
          return (
            <rect
              key={s}
              x={a - 0.5}
              y={d - 0.5}
              width="1"
              height="1"
              fill="transparent"
              role="button"
              data-square={s}
              aria-label={accessible?.label(s, cells[i]) ?? s + " " + cells[i]}
              tabIndex={accessible && s !== accessible.active ? -1 : 0}
              onFocus={() => accessible?.focus(s)}
              onClick={() => select(s)}
              onKeyDown={(e) => {
                if (accessible && e.key.startsWith("Arrow")) {
                  e.preventDefault();
                  const delta =
                    (
                      {
                        ArrowRight: 1,
                        ArrowLeft: -1,
                        ArrowUp: -8,
                        ArrowDown: 8,
                      } as Record<string, number>
                    )[e.key] * (black ? -1 : 1);
                  const next = i + delta;
                  if (
                    next >= 0 &&
                    next < 64 &&
                    (Math.abs(delta) > 1 ||
                      Math.floor(next / 8) === Math.floor(i / 8))
                  )
                    e.currentTarget.parentElement
                      ?.querySelector<SVGRectElement>(
                        '[data-square="' + square(next) + '"]',
                      )
                      ?.focus();
                }
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  select(s);
                }
              }}
            />
          );
        })}
    </g>
  );
}
export function place(b: Board, s: string, p: string) {
  const values = [...(squares(b.fen) || ".".repeat(64))];
  values[(8 - Number(s[1])) * 8 + files.indexOf(s[0])] = p;
  return (
    values
      .join("")
      .match(/.{8}/g)!
      .join("/")
      .replace(/\.+/g, (v) => String(v.length)) +
    " " +
    (b.fen.trim().split(/\s+/).slice(1).join(" ") || "w - - 0 1")
  );
}
