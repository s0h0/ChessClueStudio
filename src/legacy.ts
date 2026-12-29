import { scene, type Board } from "./model.ts";
export function legacyScene(
  fen: string,
  arrows = "",
  colors = "",
  styles = "",
  back = false,
) {
  const board = scene(fen),
    stage = back ? 4 : 0;
  const role = (s: string): Board["marks"][number]["role"] =>
    /blue/i.test(s)
      ? "focus"
      : /red|indianre|pink/i.test(s)
        ? "threat"
        : /green/i.test(s)
          ? "legal"
          : /orange/i.test(s)
            ? "candidate"
            : "neutral";
  for (const spec of arrows.split("##")) {
    const [a, b, color] = spec.split(",");
    const from = a?.slice(0, 2),
      to = b?.slice(0, 2);
    if (
      !/^[a-h][1-8]$/.test(from) ||
      !to ||
      !/^[a-h][1-8]$/.test(to) ||
      from === to
    )
      continue;
    const knight =
      Math.abs(
        (from.charCodeAt(0) - to.charCodeAt(0)) * (+from[1] - +to[1]),
      ) === 2;
    board.marks.push({
      from,
      to,
      shape: knight ? "bent" : "arrow",
      role: role(color),
      stage,
    });
  }
  const squares = new Map<string, string>();
  const tokens = colors.split("#");
  for (let i = 0; i + 1 < tokens.length; i += 2)
    squares.set(tokens[i], tokens[i + 1]);
  for (const spec of styles.split("##"))
    if (spec.includes(",border")) squares.set(spec.split(",")[0], spec);
  for (const [from, color] of squares)
    if (/^[a-h][1-8]$/.test(from))
      board.marks.push({ from, role: role(color), stage, shape: "square" });
  return board;
}

// Parse only the legacy formatting vocabulary. No DOM, CSS or URL evaluation.
export function legacyText(input = "") {
  const stack: { tag: string; role: string }[] = [];
  let text = "",
    supported = true;
  for (const token of input.split(/(<[^>]*>)/g)) {
    if (!token) continue;
    if (/^<br\s*\/?>$/i.test(token)) {
      text += "\n";
      continue;
    }
    const span = token.match(
      /^<span\s+class=["']highlight(Red|Blue)["']\s*>$/i,
    );
    if (span || /^<(b|strong)>$/i.test(token)) {
      stack.push({
        tag: span ? "span" : token.slice(1, -1).toLowerCase(),
        role: span?.[1].toLowerCase() === "red" ? "threat" : "focus",
      });
      continue;
    }
    if (/^<\/(b|strong|span)>$/i.test(token)) {
      if (stack.pop()?.tag !== token.slice(2, -1).toLowerCase())
        supported = false;
      continue;
    }
    if (token.startsWith("<")) {
      supported = false;
      continue;
    }
    const role = stack.at(-1)?.role;
    text += token
      .replace(
        /&(amp|quot|apos|lt|gt|nbsp|#39);/g,
        (_, key: string) =>
          ({
            amp: "&",
            quot: '"',
            apos: "'",
            lt: "<",
            gt: ">",
            nbsp: " ",
            "#39": "'",
          })[key]!,
      )
      .split("\n")
      .map((line) =>
        role && line.trim() ? "[" + role + "|" + line + "]" : line,
      )
      .join("\n");
  }
  return { text: text.trim(), supported: supported && !stack.length };
}
