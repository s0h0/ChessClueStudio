import { Playful } from "./playful";
import {
  faChessKing,
  faChessQueen,
  faChessRook,
  faChessKnight,
  faChessPawn,
  faChessBishop,
} from "@fortawesome/free-solid-svg-icons";
import type { Appearance } from "./model";
const icons: Record<string, typeof faChessKing> = {
  k: faChessKing,
  q: faChessQueen,
  r: faChessRook,
  b: faChessBishop,
  n: faChessKnight,
  p: faChessPawn,
};

// Original 48-unit paths. The cuts in each piece use the opposing ink.
const classic: Record<string, [string, string]> = {
  k: [
    "M22 4H26V9H31V13H26V17C40 8 46 22 36 30L34 35L37 41Q24 45 11 41L14 35L12 30C2 22 8 8 22 17V13H17V9H22Z",
    "M24 17V28M12 30Q24 26 36 30M14 35Q24 32 34 35M14 39Q24 36 34 39",
  ],
  q: [
    "M6 14L15 25L14 10L21 23L24 6L27 23L34 10L33 25L42 14L35 32L34 36L38 42H10L14 36L13 32Z",
    "M13 31Q24 27 35 31M14 36Q24 32 34 36M14 40H34",
  ],
  r: [
    "M8 6H15V12H20V6H28V12H33V6H40V17L35 22V33L39 37V42H9V37L13 33V22L8 17Z",
    "M9 17H39M13 22H35M13 33H35M10 37H38",
  ],
  b: [
    "M22 10A3.5 3.5 0 1 1 26 10C36 17 40 24 31 30L33 34Q30 38 24 36Q18 38 15 34L17 30C8 24 12 17 22 10ZM24 36Q18 43 7 39L6 42Q17 46 24 41Q31 46 42 42L41 39Q30 43 24 36Z",
    "M24 12L19 21M17 30Q24 27 31 30M21 23H27M24 20V26",
  ],
  n: [
    "M11 42Q14 33 23 25L25 20L19 24L13 31Q9 33 5 27L13 14L17 11L16 5L23 9L29 5L30 10C41 14 42 29 40 42Z",
    "M18 16L16 18M10 26L9 27M30 15Q37 21 36 33M15 37H40",
  ],
  p: [
    "M18 22A8 8 0 1 1 30 22L33 26L30 28C31 33 37 34 38 42H10C11 34 17 33 18 28L15 26Z",
    "M18 27H30M13 38H35",
  ],
};
const facet: Record<string, [string, string]> = {
  k: [
    "M21 4H27V9H32V14H27V19L37 15L42 22L33 34L38 42H10L15 34L6 22L11 15L21 19Z",
    "M24 20V30M15 34H33",
  ],
  q: [
    "M5 10L16 22L24 5L32 22L43 10L34 33L38 42H10L14 33Z",
    "M14 33H34M24 19V25",
  ],
  r: [
    "M7 6H15V13H20V6H28V13H33V6H41V18L34 24V32L40 42H8L14 32V24L7 18Z",
    "M11 20H37M14 33H34",
  ],
  b: ["M24 4L30 11L21 23L33 15L38 22L29 33L40 42H8L19 33L10 22Z", "M18 33H30"],
  n: [
    "M8 42L25 23L12 29L5 24L19 10V4L28 10H33L41 24V42Z",
    "M18 16L16 18M31 17L35 25V35",
  ],
  p: ["M17 9H31L35 18L29 26L38 42H10L19 26L13 18Z", "M19 26H29"],
};
export function Piece({
  piece,
  variant,
  editor = false,
}: {
  piece: string;
  variant: Appearance["pieces"];
  editor?: boolean;
}) {
  const key = piece.toLowerCase(),
    white = piece === piece.toUpperCase();
  const icon = icons[key]?.icon;
  if (!icon) return null;
  if (variant === "pals" || variant === "royal")
    return <Playful piece={piece} royal={variant === "royal"} />;
  const fill = white ? "#fffef7" : "#202038",
    ink = white ? "#211d36" : "#fffef7";
  if (variant === "solid")
    return (
      <g data-piece={piece}>
        {!editor && (
          <path
            d={String(icon[4])}
            transform={`translate(${0.5 - icon[0] * 0.00074 + 0.033} .195) scale(.00148)`}
            fill="#201932"
            fillOpacity=".22"
          />
        )}
        <path
          d={String(icon[4])}
          transform={`translate(${0.5 - icon[0] * 0.00074} .14) scale(.00148)`}
          strokeLinejoin="round"
          fill={fill}
          stroke={ink}
          strokeWidth={white ? 22 : 14}
        />
        {key === "p" && (
          <path
            d="M.44 .31Q.45 .25 .51 .25"
            fill="none"
            stroke={ink}
            strokeOpacity=".6"
            strokeWidth=".03"
            strokeLinecap="round"
          />
        )}
      </g>
    );
  const [outline, cut] = (variant === "classic" ? classic : facet)[key];
  return (
    <g
      data-piece={piece}
      transform="scale(.02083333)"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d={outline}
        fill={fill}
        stroke={ink}
        strokeWidth={white ? 2.45 : 1.55}
      />
      <path
        d={cut}
        fill="none"
        stroke={ink}
        strokeWidth={variant === "classic" ? 2.05 : 2.6}
      />
      {key === "q" &&
        variant === "classic" &&
        [
          [6, 13],
          [14, 9],
          [24, 6],
          [34, 9],
          [42, 13],
        ].map(([x, y]) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={2.55}
            stroke={ink}
            fill={fill}
            strokeWidth="1.7"
          />
        ))}
    </g>
  );
}
