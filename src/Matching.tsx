import type { Appearance, Illustration } from "./model";
import { Scene, sceneNames } from "./Scene";
import { Piece } from "./piece";
import { reaches } from "./reaches";
import { pieceLabel } from "./language";

type Match = Extract<Illustration, { type: "matching" }>;
const letter = (n: number) => String.fromCharCode(65 + n);
const ink = "#241d3f",
  green = "#087044",
  purple = "#5732a0";
const shapes: Record<string, string> = {
  K: "Kreuz",
  Q: "Krone mit Spitzen",
  B: "Mütze mit Schlitz",
  N: "Pferdekopf",
  R: "Zinnen",
  P: "Runder Kopf",
};

// Keep the familiar two-line layout for existing sets.
export function longRules(v: Match, lang: string) {
  return (
    v.mode === "rules" &&
    v.items.length === 3 &&
    v.items.some(({ caption }) => caption[lang]?.split("\n").length === 3)
  );
}

export function cutoutLocation(x: number, y: number) {
  if (x === 2 && y === 2) return "in der Mitte";
  const horizontal = ["ganz links", "links", "mittig", "rechts", "ganz rechts"][
    x
  ];
  return (
    horizontal +
    " " +
    ["ganz unten", "unten", "auf halber Höhe", "oben", "ganz oben"][y]
  );
}

export function matchingDescription(v: Match, lang: string, back: boolean) {
  const de = lang === "de";
  const images = v.items.map(({ piece, caption, scene }, i) => {
    let description = [...piece]
      .map((p) => (de ? (v.mode === "names" ? shapes[p] : pieceLabel(p)) : p))
      .join(", ");
    if (v.mode === "footprints" || v.mode === "directions") {
      const squares = [];
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 5; x++)
          if (reaches(piece, x - 2, y - 2))
            squares.push(de ? cutoutLocation(x, 4 - y) : "abcde"[x] + (5 - y));
      description =
        (de ? "Von der Mitte erreichbar" : "From c3") +
        " " +
        squares.join(", ");
    }
    return (
      i +
      1 +
      ". " +
      (scene ? sceneNames[scene] + " · " : "") +
      description +
      (back ? " – " + letter(v.order.indexOf(i)) + " " + caption[lang] : "")
    );
  });
  return [
    ...images,
    ...(back
      ? []
      : v.order.map((k, i) => letter(i) + " " + v.items[k]?.caption[lang])),
  ].join(". ");
}

export function PieceGroup({
  pieces,
  style,
  size,
}: {
  pieces: string;
  style: Appearance;
  size: number;
}) {
  return (
    <g>
      {[...pieces].map((p, i) => (
        <g
          key={i}
          transform={"translate(" + i * size + " 0) scale(" + size + ")"}
        >
          <Piece piece={p} variant={style.pieces} />
        </g>
      ))}
    </g>
  );
}

function Pattern({
  piece,
  style,
  prints,
  back,
}: {
  piece: string;
  style: Appearance;
  prints: boolean;
  back: boolean;
}) {
  return (
    <g>
      {Array.from({ length: 25 }, (_, j) => {
        const x = j % 5,
          y = Math.floor(j / 5);
        return (
          <g key={j} transform={"translate(" + 3.4 * x + " " + 3.4 * y + ")"}>
            <rect
              width="3.4"
              height="3.4"
              fill={j % 2 ? style.dark : style.light}
            />
            {prints && reaches(piece, x - 2, y - 2) && (
              <path
                data-print-square={"abcde"[x] + (5 - y)}
                transform="translate(1.7 1.7) rotate(24)"
                d="M-.62 .52Q-.58 .18 -.84 -.48C-1.13 -1.65 1.04 -1.9 .82 -.52L.54 .52Z M-.56 .73H.51C.61 1.7 -.73 1.7 -.56 .73Z"
                fill={ink}
                stroke="white"
                strokeWidth=".1"
              />
            )}
          </g>
        );
      })}
      {!prints &&
        Array.from({ length: 8 }, (_, j) =>
          reaches(piece, j % 2 ? 1 : 0, 1) ? (
            <path
              key={j}
              transform={"translate(8.5 8.5) rotate(" + 45 * j + ")"}
              d={
                j % 2
                  ? "M-.21 -2.6V-8.3H-1.1L0 -10.2L1.1 -8.3H.21V-2.6Z"
                  : "M-.21 -1.9V-5.8H-1L0 -7.6L1 -5.8H.21V-1.9Z"
              }
              fill={back ? purple : ink}
              stroke="white"
              strokeWidth=".08"
            />
          ) : null,
        )}
      <rect
        x=".05"
        y=".05"
        width="16.9"
        height="16.9"
        stroke={back ? green : ink}
        strokeWidth=".25"
        fill="none"
      />
      <rect
        x="6.95"
        y="6.95"
        width="3.1"
        height="3.1"
        fill="none"
        stroke="#1465dc"
        strokeWidth=".36"
        strokeDasharray=".56 .22"
      />
      {back && (
        <g transform="translate(6.8 6.8) scale(3.4)">
          <Piece piece={piece} variant={style.pieces} />
        </g>
      )}
    </g>
  );
}

export function Matching({
  visual: v,
  lang,
  style,
  back,
}: {
  visual: Match;
  lang: string;
  style: Appearance;
  back: boolean;
}) {
  const diagram = v.mode === "footprints" || v.mode === "directions";
  const step = 38 / v.items.length;
  const sayings = longRules(v, lang);
  const imageWidth = sayings ? 14.6 : 19.6;
  return (
    <g
      data-match={v.mode}
      fontFamily="StudioTitle"
      textAnchor="middle"
      fill={ink}
    >
      {v.items.map(({ piece, scene }, i) => {
        const index = back ? i : v.order[i],
          option = v.items[index];
        if (!option) return null;
        const label = letter(back ? v.order.indexOf(i) : i);
        const lines = (option.caption[lang] || "").split("\n");
        if (diagram)
          return (
            <g key={i} transform={"translate(" + 19 * i + " 0)"}>
              <Pattern
                piece={piece}
                prints={v.mode === "footprints"}
                style={style}
                back={back}
              />
              <text x="8.5" y="20.7" fontSize="3.1">
                {i + 1}
              </text>
              <rect
                y="22.2"
                width="17"
                height="15.4"
                rx="1.5"
                fill={back ? "#def2e9" : "#ede7fb"}
              />
              <text
                x="3.2"
                y="28.4"
                fill={back ? green : purple}
                fontSize="3.2"
              >
                {label}
              </text>
              <g transform="translate(5.4 22.8)">
                <PieceGroup pieces={option.piece} size={10} style={style} />
              </g>
              <text x="8.5" y="36" fontSize="2.66" fill={back ? green : ink}>
                {lines[0]}
              </text>
            </g>
          );
        const h = step - 1,
          size = Math.min(
            h - 0.25,
            scene ? 7.5 : piece.length === 2 ? 6.6 : sayings ? 9 : 10.8,
          );
        return (
          <g key={i} transform={"translate(0 " + (i * step + 0.5) + ")"}>
            <rect width={imageWidth} height={h} rx="1.55" fill="#e7eefb" />
            <text x="3.3" y={h / 2 + 1} fontSize="3" fill="#194ca1">
              {i + 1}
            </text>
            <g
              transform={
                "translate(" +
                ((scene ? 8.3 : sayings ? 9 : 12.2) -
                  (size * piece.length) / 2) +
                " " +
                (h - size) / 2 +
                ")"
              }
            >
              <PieceGroup pieces={piece} size={size} style={style} />
            </g>
            {scene && (
              <g transform={"translate(12 " + (h / 2 - 3.42) + ") scale(.285)"}>
                <Scene place={scene} />
              </g>
            )}
            {back && (
              <path
                d={"M" + imageWidth + " " + h / 2 + "h3"}
                stroke={green}
                strokeWidth=".55"
              />
            )}
            <rect
              x={imageWidth + 2.9}
              width={55 - imageWidth - 2.9}
              height={h}
              rx="1.55"
              fill={back ? "#def2e9" : "#efe9fc"}
            />
            <text
              x={imageWidth + 6.3}
              y={h / 2 + 1}
              fontSize="3.05"
              fill={back ? green : purple}
            >
              {label}
            </text>
            {lines.map((l, j) => (
              <text
                key={j}
                x={sayings ? 38.9 : 41.4}
                y={h / 2 + 1 + (j - (lines.length - 1) / 2) * 3.45}
                fontSize="2.75"
                fill={back ? green : ink}
              >
                {l}
              </text>
            ))}
          </g>
        );
      })}
    </g>
  );
}
