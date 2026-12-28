import { faChessKnight, faBolt } from "@fortawesome/free-solid-svg-icons";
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
  function text(
    value: string,
    size = f,
    color = ink,
    x = left,
    width = span,
    title = false,
  ) {
    let pos = x;
    y += size;
    for (const part of value.split(/(\[[a-z]+\|[^\]]+\])/g)) {
      const match = part.match(/^\[([a-z]+)\|(.+)\]$/);
      const role = match?.[1] as (typeof roles)[number];
      for (const word of (match ? match[2] : part).split(/(\s+)/)) {
        if (!word) continue;
        ctx ??= document.createElement("canvas").getContext("2d")!;
        ctx.font = title ? "100px StudioTitle" : "100px Studio";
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
              fontFamily={title ? "StudioTitle" : "Studio"}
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
  const club = theme === "Club",
    fantasy = theme === "Fantasy";
  const paper = club
    ? "#fcfaf3"
    : fantasy
      ? "#fff6df"
      : back
        ? "#f7f5ff"
        : "#ffffff";
  const tint = club ? "#e6eeed" : fantasy ? "#f5e6bf" : "#efeaff";
  const detail = club ? "#bc904e" : fantasy ? "#d39b46" : "#ac91f6";
  const right = W - left;
  const de = lang === "de";
  const side = back
    ? c.action
      ? de
        ? "WIRKUNG"
        : "EFFECT"
      : de
        ? "LÖSUNG"
        : "SOLUTION"
    : c.action
      ? de
        ? "AKTION"
        : "ACTION"
      : de
        ? "FRAGE"
        : "QUESTION";
  add(<rect width={W} height={H} fill={paper} />);
  if (club) {
    add(
      <rect
        x={b + 1}
        y={b + 1}
        width={w - 2}
        height={h - 2}
        fill="none"
        stroke={accent}
        strokeWidth=".45"
      />,
    );
    add(
      <path
        d={`M${left} ${left + 6}h${span}m0 .8h-${span}`}
        stroke={detail}
        strokeWidth=".22"
      />,
    );
  } else {
    add(<rect width={W} height={left + 6} fill={accent} />);
    if (fantasy) {
      add(
        <path
          d={`M0 ${left + 5}H${W}v1L${W / 2} ${left + 8}L0 ${left + 6}Z`}
          fill={detail}
        />,
      );
      for (const x of [b + 1.6, W - b - 1.6])
        add(
          <path
            d={`M${x} ${left + 10}v${H - left * 2 - 15}m-1 0l1 2 1 -2 -1 -2 -1 2`}
            stroke={detail}
            strokeWidth=".28"
            fill={detail}
          />,
        );
    } else {
      for (let i = 0; i < 18; i++)
        if (((i % 6) + Math.floor(i / 6)) % 2)
          add(
            <rect
              x={W - 24 + (i % 6) * 4}
              y={left - 6 + Math.floor(i / 6) * 4}
              width="4"
              height="4"
              fill="#ffffff"
              fillOpacity=".1"
            />,
          );
      add(
        <path
          d={`M0 ${left + 5}Q${W * 0.55} ${left + 10} ${W} ${left + 5}v1Q${W * 0.55} ${left + 11} 0 ${left + 6}Z`}
          fill={accent}
        />,
      );
    }
  }
  add(
    <rect
      x={left}
      y={left}
      width="1.25"
      height="3.9"
      rx=".55"
      fill={d?.color || ink}
      stroke={club ? accent : paper}
      strokeWidth=".25"
    />,
  );
  text(
    d?.name || "No deck",
    2.85,
    club ? accent : "#ffffff",
    left + 2.6,
    span - 17,
    true,
  );
  if (y > left + 6) overflow = true;
  add(
    <rect
      x={right - 13}
      y={left}
      width="13"
      height="4.9"
      rx={club ? 0.4 : 2.45}
      fill={club ? accent : paper}
    />,
  );
  add(
    <text
      x={right - 6.5}
      y={left + 3.45}
      fontFamily="StudioTitle"
      fontSize="2.55"
      textAnchor="middle"
      fill={club ? paper : accent}
    >
      {c.action
        ? "ACT"
        : (edition?.points ?? "?") +
          (de ? " Pkt" : edition?.points === 1 ? " pt" : " pts")}
    </text>,
  );
  y = left + 10;
  text(side, 2.2, accent, left, span, true);
  const feature = !c.front.length && !c.picture && !c.options.length && !back;
  if (feature) {
    const [iw, ih, , , path] = (c.action ? faBolt : faChessKnight).icon;
    const scale = 13 / ih;
    add(<circle cx={W / 2} cy={y + 11} r="10.5" fill={tint} />);
    add(
      <path
        d={String(path)}
        transform={`translate(${W / 2 - (iw * scale) / 2} ${y + 4.5}) scale(${scale})`}
        fill={accent}
      />,
    );
    y += 25;
  }
  text(
    (back ? c.answer : c.question)[lang] || "…",
    f * (feature ? 1.38 : 1.15),
    ink,
    left,
    span,
    true,
  );
  y += 1;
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
    const start = y,
      layer = elements.length;
    y += 1;
    if (o.image) picture(o.image, left + 8, y, 8, 7);
    const inset = o.image ? 17 : 9;
    text(o.text[lang] || "", f * 0.94, ink, left + inset, span - inset - 1);
    y = Math.max(y, start + (o.image ? 9 : 7.7));
    elements.splice(
      layer,
      0,
      <rect
        key={"option" + i}
        x={left}
        y={start}
        width={span}
        height={y - start}
        fill={tint}
        rx={club ? 0.4 : 1.7}
      />,
    );
    add(<circle cx={left + 4} cy={start + 3.75} r="2.45" fill={accent} />);
    add(
      <text
        x={left + 4}
        y={start + 4.6}
        fontSize="2.35"
        fontFamily="StudioTitle"
        textAnchor="middle"
        fill="white"
      >
        {String.fromCharCode(i + 65)}
      </text>,
    );
    y += 1.2;
  });
  if (back && c.explanation[lang]) {
    if (!boards.length && !pic) {
      y += 2;
      add(<rect x={left} y={y} width="7" height=".65" rx=".3" fill={detail} />);
      y += 2;
    }
    text(c.explanation[lang], f * 0.94);
  }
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
  if (y > H - left - 5.7) overflow = true;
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
      <text
        x={left}
        y={H - left - 0.5}
        fontSize="2.5"
        fontFamily="StudioTitle"
        fill={accent}
      >
        ChessClue
      </text>,
    );
  if (mascot) picture(mascot, left + span - 4, H - left - 5, 4, 5);
  if (!mascot) {
    if (fantasy)
      for (const x of [right - 8, right - 4.5, right - 1])
        add(
          <path
            d={`M${x} ${H - left - 4}l1 1.8 -1 1.8 -1 -1.8Z`}
            fill={detail}
          />,
        );
    else
      for (let i = 0; i < 10; i += 2)
        add(
          <rect
            x={right - 8 + (i % 5) * 1.6}
            y={H - left - 3.8 + Math.floor(i / 5) * 1.6}
            width="1.6"
            height="1.6"
            fill={accent}
          />,
        );
  }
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
