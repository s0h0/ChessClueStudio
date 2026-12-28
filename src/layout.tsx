import type { ReactNode } from "react";
import { Diagram } from "./board";
import { roles, type Project, type Card } from "./model";
let ctx: CanvasRenderingContext2D | null;
export function face(
  c: Card,
  p: Project,
  lang: string,
  deck: string,
  back = false,
  guides = false,
) {
  const {
    width: w,
    height: h,
    safe: s,
    bleed: b,
    font: f,
    theme,
    brand,
    palette,
    logo,
    mascot,
  } = p.layout;
  const W = w + 2 * b,
    H = h + 2 * b,
    left = b + s,
    span = w - 2 * s,
    edition = c.editions.find((e) => e.deck === deck),
    d = p.decks.find((d) => d.id === deck);
  const ink = "#211f37",
    accent =
      theme === "Club" ? "#19374a" : theme === "Fantasy" ? "#644184" : brand;
  const elements: ReactNode[] = [];
  let y = left,
    overflow = span < 20;
  function add(n: ReactNode) {
    elements.push(<g key={elements.length}>{n}</g>);
  }
  function picture(
    url: string,
    x: number,
    top: number,
    width: number,
    height: number,
  ) {
    add(
      <image
        href={url}
        xlinkHref={url}
        x={x}
        y={top}
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
      />,
    );
  }
  function text(value: string, size = f, color = ink, x = left, width = span) {
    let pos = x;
    y += size;
    for (const part of value.split(/(\[[a-z]+\|[^\]]+\])/g)) {
      const match = part.match(/^\[([a-z]+)\|(.+)\]$/);
      const role = match?.[1] as (typeof roles)[number];
      for (const word of (match ? match[2] : part).split(/(\s+)/)) {
        if (!word) continue;
        ctx ??= document.createElement("canvas").getContext("2d")!;
        ctx.font = "100px Studio";
        const length = (ctx.measureText(word).width * size) / 100;
        if (length > width) overflow = true;
        if (pos + length > x + width || word.includes("\n")) {
          pos = x;
          y += size * 1.35;
        }
        if (!word.trim() && pos === x) continue;
        if (word.trim())
          add(
            <text
              x={pos}
              y={y}
              fontSize={size}
              fill={palette[role] || color}
              textDecoration={match ? "underline" : undefined}
            >
              {word}
            </text>,
          );
        pos += length;
      }
    }
    y += size * 0.35 + 1;
  }
  add(
    <rect
      width={W}
      height={H}
      fill={theme === "Fantasy" ? "#fff6df" : back ? "#f4f1fb" : "#ffffff"}
    />,
  );
  add(<rect width={W} height={left + 6} fill={accent} />);
  add(<rect y={left + 6} width={W} height=".9" fill={d?.color || ink} />);
  if (theme === "Fantasy")
    for (const x of [left - 2, W - left + 2])
      add(<path d={`M${x} ${left + 9} l1 1 -1 1 -1 -1Z`} fill="#bc843e" />);
  if (theme === "Club")
    add(
      <rect
        x={left - 1}
        y={left + 8}
        width={span + 2}
        height={H - 2 * left - 7}
        fill="none"
        stroke={accent}
        strokeWidth=".2"
      />,
    );
  add(
    <rect
      x={left + span - 12}
      y={left - 0.5}
      width="12"
      height="4.7"
      rx="2.35"
      fill="#ffffff"
    />,
  );
  text(d?.name || "No deck", 2.8, "#ffffff", left, span - 13);
  if (y > left + 6) overflow = true;
  add(
    <text x={left + span - 11} y={left + 2.9} fontSize="2.6" fill={accent}>
      {c.action
        ? "ACT"
        : (edition?.points ?? "?") +
          (lang === "de" ? " Pkt" : edition?.points === 1 ? " pt" : " pts")}
    </text>,
  );
  y = left + 9;
  text(
    back
      ? lang === "de"
        ? "LÖSUNG"
        : "SOLUTION"
      : c.action
        ? lang === "de"
          ? "AKTION"
          : "ACTION"
        : lang === "de"
          ? "FRAGE"
          : "QUESTION",
    2.25,
    accent,
  );
  text((back ? c.answer : c.question)[lang] || "…", f * 1.1);
  const pic = back ? c.reverse : c.picture;
  if (pic) {
    picture(pic, left, y, span, 26);
    y += 28;
  }
  const boards = back ? c.back : c.front;
  const cols = boards.length > 1 ? 2 : 1,
    sz = Math.min(cols === 1 ? (back ? 32 : 38) : 25, (span - 2) / cols);
  boards.forEach((board, i) =>
    add(
      <Diagram
        board={board}
        palette={palette}
        key={i}
        size={sz}
        x={left + (span - cols * sz - cols + 1) / 2 + (i % cols) * (sz + 1)}
        y={y + Math.floor(i / cols) * (sz + 1)}
        stage={back ? 4 : c.visible}
      />,
    ),
  );
  y += Math.ceil(boards.length / cols) * (sz + 1);
  c.options.forEach((o, i) => {
    if (back && !o.correct) return;
    if (o.image) {
      picture(o.image, left, y, 8, 7);
    }
    const start = y;
    text(
      String.fromCharCode(i + 65) + ". " + (o.text[lang] || ""),
      f * 0.9,
      ink,
      left + (o.image ? 9 : 0),
      span - (o.image ? 9 : 0),
    );
    if (o.image) y = Math.max(y, start + 8);
  });
  if (back && c.explanation[lang]) text(c.explanation[lang], f * 0.92);
  c.hints
    .slice(0, back ? undefined : c.visible)
    .forEach((hint, i) =>
      text(
        (lang === "de" ? "Tipp " : "Hint ") +
          (i + 1) +
          " · " +
          (hint[lang] || ""),
        f * 0.82,
        accent,
      ),
    );
  if (y > H - left - 5) overflow = true;
  add(
    <path
      d={`M${left} ${H - left - 5.7}h${span}`}
      stroke={d?.color || ink}
      strokeWidth=".25"
    />,
  );
  if (logo) picture(logo, left, H - left - 5, 11, 5);
  else
    add(
      <text x={left} y={H - left - 0.5} fontSize="2.5" fill={accent}>
        ChessClue
      </text>,
    );
  if (mascot) picture(mascot, left + span - 4, H - left - 5, 4, 5);
  if (guides)
    for (const margin of [b, left])
      add(
        <rect
          x={margin}
          y={margin}
          width={W - 2 * margin}
          height={H - 2 * margin}
          stroke="#db4770"
          strokeDasharray="1 1"
          strokeWidth=".18"
          fill="none"
        />,
      );
  return {
    overflow,
    svg: (
      <svg
        xmlnsXlink="http://www.w3.org/1999/xlink"
        role="img"
        aria-label={back ? "Back" : "Front"}
        viewBox={`0 0 ${W} ${H}`}
        width={W * 4}
        height={H * 4}
        fontFamily="Studio"
        xmlns="http://www.w3.org/2000/svg"
      >
        {elements}
      </svg>
    ),
  };
}
export function slot(index: number, cols: number, reverse: boolean) {
  const col = index % cols;
  return [reverse ? cols - 1 - col : col, Math.floor(index / cols)];
}
