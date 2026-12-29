import { faChessKnight } from "@fortawesome/free-solid-svg-icons";

// Artwork uses millimetres, including the shallow offset edges that survive PDF export.
function Bulb({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} data-bulb="">
      <path
        d="M-.8 1.24C-.8 .48 -1.86 .28 -1.86 -1A1.86 1.86 0 1 1 1.86 -1C1.86 .28 .8 .48 .8 1.24Z"
        fill="#ffb02c"
        stroke="#43255c"
        strokeWidth=".2"
      />
      <ellipse cy="-1.12" rx="1.5" ry="1.57" fill="#ffe365" />
      <path
        d="M-1.11 -1.2Q-1.02 -2 -.26 -2.13"
        fill="none"
        stroke="#fffde1"
        strokeWidth=".46"
        strokeLinecap="round"
      />
      <path
        d="M0 1V-.18L-.61 -.8M0 -.18L.61 -.8"
        fill="none"
        stroke="#965116"
        strokeWidth=".25"
        strokeLinecap="round"
      />
      <rect x="-.92" y="1" width="1.84" height="1.43" rx=".53" fill="#35264b" />
      <path d="M-.6 1.64L.6 1.48" stroke="#fff4b1" strokeWidth=".24" />
      <path
        d="M-2.16 -2.75l-.36 -.32M0 -3.48v-.5M2.16 -2.75l.36 -.32"
        stroke="#ffe979"
        strokeWidth=".31"
        strokeLinecap="round"
      />
    </g>
  );
}
export function Rewards({
  points,
  test,
  practice,
  right,
  y,
  action,
}: {
  points?: number;
  test?: boolean;
  practice?: boolean;
  right: number;
  y: number;
  action: boolean;
}) {
  const count = test ? 0 : (points ?? 0);
  const width = count ? 5 * count + 2.8 : test ? 12 : 9;
  return (
    <g
      transform={`translate(${right} ${y})`}
      aria-label={
        test
          ? "Test"
          : action
            ? "Action"
            : count + (practice ? " practice stars" : " points")
      }
    >
      <rect
        x={-width}
        data-score-band=""
        y="-3.9"
        width={width}
        height="7.8"
        rx="3.9"
        fill="#241146"
        fillOpacity=".52"
      />
      {Array.from({ length: count }, (_, i) => (
        <g transform="translate(0 .55)" key={i}>
          <Bulb x={-3.9 - i * 5} />
        </g>
      ))}
      {!count && (
        <text
          x={-width / 2}
          y=".9"
          fill="white"
          textAnchor="middle"
          fontFamily="StudioTitle"
          fontSize={action || test ? 2.45 : 3.8}
        >
          {test ? "TEST" : action ? "ACT" : points === 0 ? "0" : "?"}
        </text>
      )}
    </g>
  );
}

export function Wordmark({
  x,
  y,
  mascot,
  logo,
}: {
  x: number;
  y: number;
  mascot?: string;
  logo?: string;
}) {
  const word = mascot ? 7.5 : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      {mascot && (
        <image
          href={mascot}
          xlinkHref={mascot}
          data-brand-icon=""
          x="0"
          y="-3.65"
          width="6.15"
          height="7.3"
          preserveAspectRatio="xMidYMid meet"
        />
      )}
      {logo ? (
        <image
          href={logo}
          xlinkHref={logo}
          x={word}
          y="-4"
          width="18"
          height="8"
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        <g
          transform={`translate(${word} 0)`}
          fontSize="3.9"
          fontFamily="StudioTitle"
        >
          <text y="1.84" fill="#2b174e">
            ChessClue
          </text>
          <text data-brand-name="" y="1.44" fill="#ffba52">
            Chess
          </text>
          <text x="12.95" y="1.44" fill="#fff">
            Clue
          </text>
        </g>
      )}
    </g>
  );
}

export function Surface({
  W,
  H,
  top,
  accent,
  back,
}: {
  W: number;
  H: number;
  top: number;
  accent: string;
  back: boolean;
}) {
  const [iw, ih, , , shape] = faChessKnight.icon;
  const scale = Math.min((H * 0.68) / ih, (W * 0.87) / iw);
  return (
    <g aria-hidden="true">
      <rect width={W} height={H} fill={back ? "#f0faf8" : "#fffeff"} />
      <g
        transform={`translate(${W - iw * scale * 0.72} ${H - ih * scale * 0.99}) rotate(-13) scale(${scale})`}
      >
        <path d={String(shape)} fill={accent} fillOpacity=".045" />
      </g>
      {Array.from({ length: 24 }, (_, i) => (
        <rect
          key={i}
          x={(i % 8) * 7 - 20}
          y={Math.floor(i / 8) * 7}
          width="7"
          height="7"
          transform={`translate(0 ${H - 19}) rotate(24)`}
          fill={accent}
          fillOpacity={(i + Math.floor(i / 8)) % 2 ? 0.035 : 0}
        />
      ))}
      <path
        d={`M0 ${H - 3} Q${W * 0.6} ${H - 12} ${W} ${H - 5}V${H}H0Z`}
        fill={accent}
        fillOpacity=".09"
      />
      <path
        d={`M0 0H${W}V${top}Q${W * 0.52} ${top + 3} 0 ${top + 0.6}Z`}
        fill={back ? "#90dfc8" : "#c6a9ed"}
      />
      <path
        d={`M0 0H${W}V${top}Q${W * 0.5} ${top + 1.6} 0 ${top - 0.3}Z`}
        fill={accent}
      />
      <path
        d={`M0 0H${W * 0.76}Q${W * 0.38} ${top * 0.8} 0 ${top * 0.55}Z`}
        fill="#ffffff"
        fillOpacity=".1"
      />
      <path
        d={`M${W} 0V${top}Q${W * 0.79} ${top + 0.3} ${W * 0.48} ${top + 0.35}L${W * 0.72} 0Z`}
        fill="#240e50"
        fillOpacity=".2"
      />
      {Array.from(
        { length: 20 },
        (_, i) =>
          (i + Math.floor(i / 5)) % 2 === 1 && (
            <rect
              key={i}
              x={W * 0.5 + (i % 5) * 4}
              y={Math.floor(i / 5) * 4 - 2}
              width="4"
              height="4"
              fill="white"
              fillOpacity=".07"
            />
          ),
      )}
    </g>
  );
}

// Reserve measured space for the reverse explanation, hints and options first.
export function boardSpace(width: number, available: number, count: number) {
  const columns = count > 1 ? 2 : 1,
    rows = Math.ceil(count / columns);
  const gap = 2;
  const size = Math.max(
    15,
    Math.min(
      (width - gap * (columns - 1)) / columns,
      (available - gap * (rows - 1)) / rows,
    ),
  );
  return { columns, rows, gap, size, height: rows * size + gap * (rows - 1) };
}
