import { useState, type ComponentProps } from "react";
import { Diagram } from "./board";
import { pieceLabel } from "./language";

export function PlayBoard({
  lang = "de",
  ...props
}: { lang?: "de" | "en" } & Omit<
  ComponentProps<typeof Diagram>,
  "accessible" | "externalCoordinates"
>) {
  const [active, focus] = useState(
    props.board.orientation === "black" ? "h1" : "a8",
  );
  const margins = !props.select && props.board.coordinates;
  return (
    <Diagram
      {...props}
      externalCoordinates
      size={margins ? 8.65 : 8}
      x={margins ? -0.65 : 0}
      accessible={{
        active,
        focus,
        label: (s, p) =>
          s +
          " " +
          (lang === "en"
            ? p === "."
              ? "empty"
              : (p === p.toUpperCase() ? "white " : "black ") +
                (
                  {
                    k: "king",
                    q: "queen",
                    b: "bishop",
                    n: "knight",
                    r: "rook",
                    p: "pawn",
                  } as Record<string, string>
                )[p.toLowerCase()]
            : pieceLabel(p)),
      }}
    />
  );
}
