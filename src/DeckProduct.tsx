import { useId } from "react";
import {
  Grid3X3,
  Crown,
  Move,
  ShieldCheck,
  Swords,
  Target,
  Flag,
  Castle,
  Trophy,
  Brain,
  Gift,
  Zap,
  Users,
} from "lucide-react";
import unicorn from "./assets/unicorn.png";
import sets from "./cardSets.json";

const motifs: Record<string, [string, typeof Crown]> = {
  "mini-01": ["Schachbrett", Grid3X3],
  "mini-02": ["Figuren", Crown],
  "mini-03": ["Zugregeln", Move],
  "mini-04": ["Königsschutz", ShieldCheck],
  "mini-05": ["Verteidigung", Swords],
  "mini-06": ["Taktik", Target],
  "mini-07": ["Schachmatt", Flag],
  "mini-08": ["Eröffnung", Castle],
  "mini-09": ["Endspiel", Trophy],
  "mini-10": ["Strategie", Brain],
};
const gold = "#ffda88";
function Brand({ x, y }: { x: number; y: number }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={27}
      fontWeight="bold"
      letterSpacing="-1"
      textAnchor="middle"
      fill={gold}
    >
      Chess<tspan fill="white">Clue</tspan>
    </text>
  );
}

// Draw the packaging at a fixed scale so the type and foil lines resize with it.
export function DeckProduct({ set }: { set?: (typeof sets)[number] }) {
  const uid = useId().replaceAll(":", "");
  const paint = (name: string) => "url(#" + uid + name + ")";
  const [title, Icon] = set
    ? (motifs[set.id] ?? ["Lernziel", Grid3X3])
    : (["Paket", Gift] as const);
  const number = set?.name.slice(0, 2);
  const color = set?.color ?? "#58348f";
  return (
    <svg
      className="deck-product"
      viewBox="0 0 600 340"
      role="img"
      aria-label={
        set
          ? "Verpackungsentwurf für " + set.name
          : "Komplettpaket mit zehn farbigen Decks und Aktionskarten"
      }
    >
      <defs>
        <linearGradient id={uid + "scene"} x2="1" y2="1">
          <stop stopColor="#fffaf1" />
          <stop offset="1" stopColor={color} stopOpacity=".24" />
        </linearGradient>
        <linearGradient id={uid + "gloss"} x2=".85" y2="1">
          <stop stopColor="white" stopOpacity=".28" />
          <stop offset=".42" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="#160a30" stopOpacity=".52" />
        </linearGradient>
        <linearGradient id={uid + "edge"}>
          <stop stopOpacity=".6" />
          <stop offset=".1" stopOpacity=".2" />
          <stop offset="1" stopOpacity=".55" />
        </linearGradient>
        <filter
          id={uid + "shadow"}
          x="-40%"
          y="-40%"
          width="200%"
          height="200%"
        >
          <feDropShadow
            dx="7"
            dy="10"
            stdDeviation="7"
            floodColor="#241733"
            floodOpacity=".33"
          />
        </filter>
        <pattern
          id={uid + "check"}
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0h20v20H0zM20 20h20v20H20z" fill="#fff" opacity=".055" />
        </pattern>
      </defs>
      <rect width="600" height="340" fill="#fff" />
      <rect width="600" height="340" fill={paint("scene")} />
      <path fill={color} opacity=".06" d="M0 205L600 125V340H0Z" />
      <g filter={paint("shadow")}>
        {set ? (
          <g transform="translate(85 43) skewY(3)">
            <path d="M0 0L42 -19H224L182 0Z" fill={color} />
            <path d="M0 0L42 -19H224L182 0Z" fill="white" opacity=".28" />
            <path d="M182 0L224 -19V235L182 254Z" fill={color} />
            <path d="M182 0L224 -19V235L182 254Z" fill={paint("edge")} />
            <text
              transform="translate(198 105) rotate(90)"
              fontWeight="bold"
              fill="white"
              fontSize="15"
              textAnchor="middle"
            >
              ChessClue · {number}
            </text>
            <rect width="182" height="254" rx="3" fill={color} />
            <rect width="182" height="254" fill={paint("check")} />
            <rect width="182" height="254" fill={paint("gloss")} />
            <rect
              x="7"
              y="7"
              width="168"
              height="240"
              rx="3"
              fill="none"
              stroke={gold}
            />
            <Brand x={91} y={41} />
            <text
              x="91"
              y="61"
              fill="white"
              textAnchor="middle"
              fontSize="11"
              letterSpacing="3"
            >
              CARD GAME
            </text>
            <circle cx="91" cy="132" r="52" stroke={gold} fill="#ffffff15" />
            <image href={unicorn} x="40" y="68" width="102" height="121" />
            <text
              x="91"
              y="211"
              textAnchor="middle"
              fontSize="21"
              fontWeight="bold"
              fill="white"
            >
              {title}
            </text>
            <text
              x="91"
              y="232"
              textAnchor="middle"
              fontSize="12"
              letterSpacing="2"
              fill={gold}
            >
              DECK {number}
            </text>
          </g>
        ) : (
          <g transform="translate(52 43) skewY(3)">
            {sets.map((deck, i) => (
              <g key={deck.id} transform={`translate(${i * 35} 0)`}>
                <rect width="35" height="208" fill={deck.color} rx="3" />
                <path d="M0 0L29 -16H64L35 0Z" fill={deck.color} />
                <path d="M0 0L29 -16H64L35 0Z" fill="white" opacity=".3" />
                <rect width="35" height="208" fill={paint("gloss")} />
                <text
                  x="17"
                  y="26"
                  textAnchor="middle"
                  fill="white"
                  fontWeight="bold"
                  fontSize="16"
                >
                  {deck.name.slice(0, 2)}
                </text>
                <text
                  transform="translate(13 37) rotate(90)"
                  fill="white"
                  fontSize="13"
                >
                  {motifs[deck.id]?.[0] ?? deck.name.slice(5)}
                </text>
              </g>
            ))}
            <path d="M350 0L379 -16V226L350 242Z" fill="#331b56" />
            <rect
              x="-5"
              y="126"
              width="359"
              height="116"
              rx="4"
              fill="#45216e"
            />
            <rect
              x="-5"
              y="126"
              width="359"
              height="116"
              fill={paint("check")}
            />
            <rect
              x="-5"
              y="126"
              width="359"
              height="116"
              fill={paint("gloss")}
            />
            <path d="M0 133H347M0 235H347" stroke={gold} />
            <image href={unicorn} x="10" y="135" width="80" height="95" />
            <Brand x={182} y={180} />
            <text
              x="182"
              y="206"
              textAnchor="middle"
              fill={gold}
              fontSize="14"
              letterSpacing="2"
            >
              KOMPLETTPAKET
            </text>
          </g>
        )}
      </g>
      {(set ? [Icon, Icon] : [Gift, Users, Zap]).map((Symbol, i, arr) => {
        const front = i === arr.length - 1;
        const face = front ? "#fffbef" : color;
        const ink = front ? color : gold;
        const transform = set
          ? front
            ? "translate(363 85) rotate(10)"
            : "translate(312 86) rotate(-9)"
          : `translate(${407 + 21 * i} ${115 - 14 * i}) rotate(${-14 + 14 * i}) scale(.81)`;
        return (
          <g key={i} transform={transform} filter={paint("shadow")}>
            <rect
              width="145"
              height="204"
              rx="11"
              fill={face}
              stroke="#fff"
              strokeWidth="2"
            />
            <rect
              x="7"
              y="7"
              width="131"
              height="190"
              rx="7"
              fill="none"
              stroke={ink}
            />
            <text
              x="72"
              y="35"
              fontWeight="bold"
              fontSize="14"
              textAnchor="middle"
              fill={ink}
            >
              {set ? "ChessClue" : "ACTION"}
            </text>
            <circle cx="72" cy="98" r="42" fill={ink} opacity=".09" />
            <Symbol x={44} y={70} size={56} color={ink} strokeWidth={1.6} />
            <text
              x="72"
              y="173"
              fontWeight="bold"
              fontSize="15"
              textAnchor="middle"
              fill={ink}
            >
              {set ? title : ["Tipp", "Gemeinsam", "Zusatzfrage"][i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
