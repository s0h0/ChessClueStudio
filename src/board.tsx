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
export function line(from: string, to: string, black: boolean, bent: boolean) {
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
  const tip = [u - 0.24 * ux, v - 0.24 * uy];
  const shaft =
    "M" +
    (x + (0.29 * dx) / first) +
    " " +
    (y + (0.29 * dy) / first) +
    (bent ? " L" + turn.join(" ") : "") +
    " L" +
    (tip[0] - 0.2 * ux) +
    " " +
    (tip[1] - 0.2 * uy);
  return {
    tip,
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
const germanPieces: Record<string, string> = {
  k: "König",
  q: "Dame",
  r: "Turm",
  b: "Läufer",
  n: "Springer",
  p: "Bauer",
};
function pieceLabel(piece: string) {
  if (piece === ".") return "leer";
  const key = piece.toLowerCase();
  return germanPieces[key] + (piece === key ? ", schwarz" : ", weiß");
}
export function Diagram({
  board: b,
  palette,
  style = originalLook,
  stage = 4,
  x = 0,
  y = 0,
  size = 8,
  select,
  externalCoordinates = false,
  keyboardBoard,
}: {
  board: Board;
  palette: Project["layout"]["palette"];
  style?: Appearance;
  stage?: number;
  x?: number;
  y?: number;
  size?: number;
  select?: (s: string) => void;
  externalCoordinates?: boolean;
  keyboardBoard?: { cell: number; focus: (i: number) => void };
}) {
  const black = b.orientation === "black",
    cells = squares(b.fen) || ".".repeat(64);
  const margins = b.coordinates && !select ? 0.65 : 0;
  const marks = b.marks.filter((m) => m.stage <= stage);
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / (8 + margins)}) translate(${margins} 0)`}
    >
      {[...cells].map((p, i) => {
        const s = square(i),
          [u, v] = center(s, black),
          dark = (i + Math.floor(i / 8)) % 2;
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
            {p !== "." && (
              <Piece piece={p} variant={style.pieces} editor={!!select} />
            )}
          </g>
        );
      })}
      {marks.map((m, i) => {
        const [a, d] = center(m.from, black),
          c = palette[m.role],
          l = line(m.from, m.to || m.from, black, m.shape === "bent");
        return (
          <g key={i} data-role={m.role} data-from={m.from} data-to={m.to}>
            <title>{[m.role, m.from, m.to].join(" ")}</title>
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
                    m.role === "candidate" ? ".18 .09" : undefined
                  }
                />
                <path
                  d="M0 0 L-.32 -.19 L-.32 .19Z"
                  fill={c}
                  stroke="white"
                  strokeWidth=".025"
                  transform={`translate(${l.tip.join(" ")}) rotate(${l.angle})`}
                />
              </>
            ) : m.shape === "circle" ? (
              <circle
                cx={a}
                cy={d}
                r=".43"
                stroke={c}
                strokeWidth=".09"
                strokeDasharray={m.role === "threat" ? ".14 .06" : undefined}
                fill={c}
                fillOpacity=".1"
              />
            ) : (
              <rect
                x={a - 0.46}
                y={d - 0.46}
                width=".92"
                height=".92"
                stroke={c}
                strokeWidth=".08"
                strokeDasharray={m.role === "threat" ? ".14 .06" : undefined}
                fill={c}
                fillOpacity=".1"
              />
            )}
          </g>
        );
      })}
      {select &&
        Array.from({ length: 64 }, (_, i) => {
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
              aria-label={
                s + " " + (keyboardBoard ? pieceLabel(cells[i]) : cells[i])
              }
              data-cell={keyboardBoard ? i : undefined}
              tabIndex={!keyboardBoard || i === keyboardBoard.cell ? 0 : -1}
              onFocus={() => keyboardBoard?.focus(i)}
              onClick={() => select(s)}
              onKeyDown={(e) => {
                if (keyboardBoard) {
                  const delta = (
                    {
                      ArrowUp: -8,
                      ArrowDown: 8,
                      ArrowLeft: -1,
                      ArrowRight: 1,
                    } as Record<string, number>
                  )[e.key];
                  if (delta) {
                    e.preventDefault();
                    const next = i + (black ? -delta : delta);
                    if (
                      Math.abs(delta) === 1 &&
                      Math.floor(i / 8) !== Math.floor(next / 8)
                    )
                      return;
                    e.currentTarget.parentElement
                      ?.querySelector<SVGRectElement>(`[data-cell="${next}"]`)
                      ?.focus();
                    return;
                  }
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
