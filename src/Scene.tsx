import type { Card } from "./model";

type Place = NonNullable<Card["scene"]>;

export const sceneNames = {
  moat: "Graben",
  bridge: "Brücke",
  gate: "Tor",
};

export function Scene({ place }: { place: Place }) {
  return (
    <g
      data-scene={place}
      stroke="#302052"
      strokeWidth="1.25"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect
        x="0"
        y="0"
        width="24"
        height="24"
        rx="5"
        stroke="none"
        fill="#fff9ed"
      />
      {place === "gate" ? (
        <path
          fill="#f3ac54"
          d="M4 20V4h4v3h2V4h4v3h2V4h4v16h-5v-6a3 3 0 0 0-6 0v6Z"
        />
      ) : (
        <>
          {place === "bridge" ? (
            <path fill="#ed9650" d="M2 14V9Q12 0 22 9v5h-4Q12 5 6 14Z" />
          ) : (
            <path fill="#75c697" d="M2 5h4l3 9H2Z M22 5h-4l-3 9h7Z" />
          )}
          <path
            d="M3 16q3 -2 6 0t6 0t6 0M3 20q3 -2 6 0t6 0t6 0"
            fill="none"
            stroke="#1469aa"
            strokeWidth="1.8"
          />
        </>
      )}
    </g>
  );
}
