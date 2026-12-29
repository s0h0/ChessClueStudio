import { defaultPalette, legend } from "./annotations";
export function SymbolKey({
  lang,
  colors = defaultPalette,
}: {
  lang: string;
  colors?: typeof defaultPalette;
}) {
  const de = lang === "de";
  return (
    <details className="legend">
      <summary>{de ? "Zeichenschlüssel" : "Symbol key"}</summary>
      <ul>
        {Object.entries(legend).map(([role, style]) => (
          <li key={role}>
            <span
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "0.85em",
                height: "0.85em",
                border: "1px solid currentColor",
                backgroundColor: colors[role as keyof typeof colors],
              }}
            />{" "}
            <strong>{de ? style.meaning : role}</strong> ·{" "}
            {de
              ? style.cue
              : (
                  {
                    focus: "inner frame",
                    candidate: "dashed ring",
                    legal: "dot",
                    threat: "dashes and !",
                    defense: "dots and shield",
                    correct: "tick",
                    incorrect: "cross",
                    solution: "number or tick",
                    neutral: "outline",
                  } as Record<string, string>
                )[role]}
          </li>
        ))}
      </ul>
    </details>
  );
}
