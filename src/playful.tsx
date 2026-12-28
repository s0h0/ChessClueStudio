// Round silhouettes leave room for faces and crown details at small print sizes.
const shapes: Record<string, string> = {
  k: "M21 3H27V7H31V12H27V16C43 8 46 23 35 33L37 40Q24 45 11 40L13 33C2 23 5 8 21 16V12H17V7H21Z",
  q: "M6 13Q14 21 16 10L20 16L24 5L28 16L32 10Q34 21 42 13L36 33L39 40Q24 45 9 40L12 33Z",
  r: "M8 7H16V13H21V7H27V13H32V7H40V18L36 22V32Q41 35 39 42H9Q7 35 12 32V22L8 18Z",
  b: "M22 10A3.5 3.5 0 1 1 26 10Q43 21 33 32Q41 35 41 41Q32 44 24 40Q16 44 7 41Q7 35 15 32Q5 21 22 10Z",
  p: "M17 28A11 11 0 1 1 31 28Q33 34 37 36Q40 40 37 42H11Q8 40 11 36Q15 34 17 28Z",
  n: "M8 41Q10 33 22 25L16 28Q7 34 4 25L16 11L16 4L24 9L30 5L31 11Q43 15 41 41Z",
};
export function Playful({ piece, royal }: { piece: string; royal: boolean }) {
  const k = piece.toLowerCase(),
    light = k !== piece;
  const body = light ? "#fff9e6" : royal ? "#38265e" : "#222037",
    line = light ? "#251d44" : "#fff7e2";
  const y = k === "p" ? 18 : k === "r" ? 25 : 23;
  return (
    <g
      transform="scale(.02083333)"
      data-piece={piece}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d={shapes[k]}
        fill={body}
        stroke={line}
        strokeWidth={light ? 2.45 : 1.9}
      />
      {k === "b" && <path d="M25 11L19 18" stroke={line} strokeWidth="2.8" />}
      {k === "n" ? (
        <>
          <circle cx="19" cy="16" r="2.4" fill={line} />
          <path
            d="M6 26Q11 28 13 24"
            fill="none"
            stroke={line}
            strokeWidth="1.8"
          />
          {royal && (
            <path
              d="M16 12L4 3L13 17Z"
              fill="#ffb434"
              stroke="#503352"
              strokeWidth="1.4"
            />
          )}
          <path
            d="M30 15Q37 20 36 31L31 28"
            stroke={royal ? "#e59c2e" : line}
            strokeWidth="2.6"
            fill="none"
          />
        </>
      ) : royal ? (
        <path
          d={`M24 ${y - 6}l2.2 4.5 5.2 1-4 3.7.9 5-4.3-2.4-4.3 2.4.9-5-4-3.7 5.2-1Z`}
          fill="#ffc340"
          stroke="#865029"
          strokeWidth="1.1"
        />
      ) : (
        <g transform={`translate(24 ${y})`} fill={line}>
          <ellipse cx="-5.5" cy="0" rx="1.8" ry="2.4" />
          <ellipse cx="5.5" cy="0" rx="1.8" ry="2.4" />
          <path d="M-3 3Q0 7 3 3" fill="none" stroke={line} strokeWidth="1.7" />
        </g>
      )}
      {k === "q" &&
        [6, 24, 42].map((x) => (
          <circle
            key={x}
            cx={x}
            cy={x === 24 ? 5 : 12}
            r="2.6"
            fill={royal ? "#ffbf35" : body}
            stroke={line}
            strokeWidth="1.5"
          />
        ))}
      <path
        d={
          k === "p"
            ? "M17 31Q24 33 31 31"
            : k === "b"
              ? "M15 33Q24 36 33 33"
              : "M13 35H36"
        }
        fill="none"
        stroke={royal ? "#d88b22" : line}
        strokeWidth="2.4"
      />
    </g>
  );
}
