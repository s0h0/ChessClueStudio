import type { Appearance, Illustration } from "./model";
import { originalLook } from "./model";
import { Piece } from "./piece";

function reaches(piece: string, x: number, y: number) {
  const a = Math.abs(x),
    b = Math.abs(y);
  if (!a && !b) return false;
  switch (piece) {
    case "P":
      return x === 0 && y === -1;
    case "N":
      return a * b === 2;
    case "B":
      return a === b;
    case "R":
      return a * b === 0;
    case "Q":
      return a === b || a * b === 0;
    case "K":
      return Math.max(a, b) === 1;
  }
}

export function Artwork({
  visual,
  lang,
  style = originalLook,
  back,
}: {
  visual: Illustration;
  lang: string;
  style?: Appearance;
  back: boolean;
}) {
  const ink = "#29233d";
  if (visual.type === "grid")
    return (
      <g fontFamily="StudioTitle" fontSize="3.1" textAnchor="middle">
        {Array.from(visual.letters[lang] || "")
          .slice(0, 64)
          .map((letter, i) => {
            const marked = visual.marked[lang]?.includes(i);
            return (
              <g
                key={i}
                transform={`translate(${7.5 + (i % 8) * 5} ${Math.floor(i / 8) * 5})`}
              >
                <rect
                  width="4.85"
                  height="4.85"
                  rx=".6"
                  fill={marked ? "#12695f" : "#ede8f8"}
                />
                <text x="2.42" y="3.5" fill={marked ? "white" : ink}>
                  {letter}
                </text>
              </g>
            );
          })}
      </g>
    );
  if (visual.type === "tracks")
    return (
      <g>
        {[...visual.pieces].map((piece, i) => (
          <g
            key={i}
            transform={`translate(${(i % 3) * 18.6} ${Math.floor(i / 3) * 20.5})`}
          >
            {Array.from({ length: 25 }, (_, j) => {
              const x = j % 5,
                y = Math.floor(j / 5);
              return (
                <g key={j} transform={`translate(${x * 3.48} ${y * 3.48})`}>
                  <rect
                    width="3.48"
                    height="3.48"
                    fill={j % 2 ? style.dark : style.light}
                  />
                  {reaches(piece, x - 2, y - 2) && (
                    <circle
                      cx="1.74"
                      cy="1.74"
                      r=".75"
                      fill={ink}
                      stroke="white"
                      strokeWidth=".2"
                    />
                  )}
                  {j === 12 &&
                    (back ? (
                      <g transform="scale(3.48)">
                        <Piece piece={piece} variant={style.pieces} />
                      </g>
                    ) : (
                      <text
                        x="1.74"
                        y="2.6"
                        textAnchor="middle"
                        fontFamily="StudioTitle"
                        fontSize="2.6"
                        fill={ink}
                      >
                        {String.fromCharCode(i + 65)}
                      </text>
                    ))}
                </g>
              );
            })}
          </g>
        ))}
      </g>
    );
  const cols = visual.items.length > 3 ? 2 : 1,
    rows = Math.ceil(visual.items.length / cols);
  const w = 55 / cols,
    h = Math.min(13, 39 / rows);
  return (
    <g>
      {visual.items.map(({ piece, caption }, i) => (
        <g
          key={i}
          transform={`translate(${(i % cols) * w} ${Math.floor(i / cols) * h})`}
        >
          <rect
            x=".5"
            y=".5"
            width={w - 1}
            height={h - 1}
            rx="2"
            fill={back ? "#dfefe9" : "#efe9fb"}
          />
          <g transform="translate(1 1) scale(11)">
            <Piece piece={piece} variant={style.pieces} />
          </g>
          <text
            x="12.5"
            y="7.6"
            fontSize="2.8"
            fontFamily="StudioTitle"
            fill={ink}
          >
            {caption[lang]}
          </text>
        </g>
      ))}
    </g>
  );
}

// Small hint pictogram. The owner's full mascot remains a local brand asset.
export function UnicornIcon() {
  return (
    <g
      data-unicorn-icon=""
      strokeLinejoin="round"
      strokeWidth="1.4"
      stroke="#573495"
    >
      <path fill="#fcb944" d="M10 12L2 1L6 15Z" />
      <path fill="#9363cc" d="M9 10Q23 3 23 23H11L15 13Z" />
      <path
        fill="white"
        d="M3 16L9 8L14 3L14 9Q20 11 18 23H9L12 16L6 20Q1 20 3 16Z"
      />
      <circle cx="9.5" cy="12.4" r="1.2" fill="#382157" stroke="none" />
    </g>
  );
}
