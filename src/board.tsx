import {
  faChessKing,
  faChessQueen,
  faChessRook,
  faChessKnight,
  faChessPawn,
  faChessBishop,
} from "@fortawesome/free-solid-svg-icons";
import { squares, type Board, type Project } from "./model";
const icons: Record<string, typeof faChessKing> = {
  k: faChessKing,
  q: faChessQueen,
  r: faChessRook,
  b: faChessBishop,
  n: faChessKnight,
  p: faChessPawn,
};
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
  return {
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
  stage = 4,
  x = 0,
  y = 0,
  size = 8,
  select,
}: {
  board: Board;
  palette: Project["layout"]["palette"];
  stage?: number;
  x?: number;
  y?: number;
  size?: number;
  select?: (s: string) => void;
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
          dark = (i + Math.floor(i / 8)) % 2,
          white = p === p.toUpperCase();
        const icon = icons[p.toLowerCase()]?.icon;
        return (
          <g key={s} transform={`translate(${u - 0.5} ${v - 0.5})`}>
            <rect width="1" height="1" fill={dark ? "#92ada3" : "#f1efe3"} />
            {margins > 0 && u === 0.5 && (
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
            {margins > 0 && v === 7.5 && (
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
            {b.coordinates && select && (
              <text x=".03" y=".19" fontSize=".18" fill="#192b30">
                {s}
              </text>
            )}
            {icon && !select && (
              <path
                d={String(icon[4])}
                transform={`translate(${0.5 - icon[0] * 0.00074 + 0.033} .195) scale(.00148)`}
                fill="#201932"
                fillOpacity=".22"
              />
            )}
            {icon && (
              <path
                d={String(icon[4])}
                transform={`translate(${0.5 - icon[0] * 0.00074} .14) scale(.00148)`}
                strokeLinejoin="round"
                fill={white ? "#fffef7" : "#202038"}
                stroke={white ? "#252037" : "#ffffff"}
                strokeWidth={white ? 20 : 7}
              />
            )}
          </g>
        );
      })}
      {marks.map((m, i) => {
        const [a, d] = center(m.from, black),
          c = palette[m.role],
          l = line(m.from, m.to || m.from, black, m.shape === "bent");
        return (
          <g key={i}>
            {m.to ? (
              <>
                <path d={l.path} fill="none" stroke={c} strokeWidth=".095" />
                <path
                  d="M0 0 L-.34 -.2 L-.34 .2Z"
                  fill={c}
                  transform={`translate(${l.u} ${l.v}) rotate(${l.angle})`}
                />
              </>
            ) : m.shape === "circle" ? (
              <circle
                cx={a}
                cy={d}
                r=".43"
                stroke={c}
                strokeWidth=".09"
                fill="none"
              />
            ) : (
              <rect
                x={a - 0.46}
                y={d - 0.46}
                width=".92"
                height=".92"
                stroke={c}
                strokeWidth=".08"
                fill="none"
              />
            )}
            <rect
              x={a + 0.08}
              y={d + 0.16}
              width=".41"
              height=".3"
              fill="#fff"
            />
            <text x={a + 0.09} y={d + 0.39} fill={c} fontSize=".21">
              {m.role.slice(0, 2).toUpperCase()}
            </text>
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
              aria-label={s + " " + cells[i]}
              tabIndex={0}
              onClick={() => select(s)}
              onKeyDown={(e) => {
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
