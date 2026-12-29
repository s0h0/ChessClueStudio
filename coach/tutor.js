import { Chess } from "chess.js";
import { suggest } from "./engine.js";
export const names = {
  p: "Bauer",
  r: "Turm",
  b: "Läufer",
  n: "Springer",
  q: "Dame",
  k: "König",
};
const rules = {
  p: "Bauern ziehen ein Feld vorwärts, vom Startfeld auch zwei. Sie schlagen schräg nach vorn.",
  n: "Springer ziehen zwei Felder in eine Richtung und eins quer dazu. Sie dürfen über Figuren springen.",
  b: "Läufer ziehen diagonal auf freien Linien. Sie bleiben immer auf derselben Feldfarbe.",
  r: "Türme ziehen gerade entlang einer Reihe oder Linie. Andere Figuren versperren ihnen den Weg.",
  q: "Die Dame zieht gerade oder diagonal, solange der Weg frei ist.",
  k: "Der König zieht ein Feld in jede Richtung. Sein Zielfeld darf nicht angegriffen sein.",
};
const side = (c) => (c === "w" ? "Weiß" : "Schwarz");
const label = (m) => names[m.piece] + " " + m.from + " → " + m.to;
const list = (a) => a.join(", ") || "keine";
export function end(g) {
  if (g.isCheckmate())
    return "Schachmatt! " + side(g.turn() === "w" ? "b" : "w") + " gewinnt.";
  if (g.isStalemate())
    return "Patt! Kein legaler Zug und kein Schach. Die Partie endet remis.";
  if (g.isDraw())
    return (
      "Remis durch " +
      (g.isThreefoldRepetition()
        ? "Stellungswiederholung"
        : g.isInsufficientMaterial()
          ? "unzureichendes Material"
          : "die 50-Züge-Regel") +
      "."
    );
  return "";
}
export function explain(m) {
  const g = new Chess(m.after);
  const lines = [];
  if (m.promotion) lines.push("Umwandlung in " + names[m.promotion] + ".");
  if (m.captured)
    lines.push(
      names[m.captured] +
        " geschlagen" +
        (m.isEnPassant() ? " (en passant)" : "") +
        ".",
    );
  if (end(g)) return [...lines, end(g)].join(" ");
  if (g.inCheck())
    lines.push("Schach! " + side(g.turn()) + " muss den König schützen.");
  const threats = g
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color !== m.color &&
        p.type !== "k" &&
        g.attackers(p.square, m.color).includes(m.to),
    );
  if (threats.length)
    lines.push(
      "Angriff auf " +
        threats.map((p) => names[p.type] + " " + p.square).join(" und ") +
        ".",
    );
  if (g.isAttacked(m.to, g.turn()) && !g.isAttacked(m.to, m.color))
    lines.push(
      "Achtung, die Figur auf " + m.to + " ist angegriffen und ungedeckt.",
    );
  if (m.isKingsideCastle() || m.isQueensideCastle())
    lines.push(
      "Die Rochade bringt den König an den Rand und aktiviert den Turm.",
    );
  if (!lines.length) {
    const centers = ["e4", "d4", "e5", "d5"].filter((s) =>
      g.attackers(s, m.color).includes(m.to),
    );
    if (centers.length)
      lines.push("Die Figur kontrolliert im Zentrum " + list(centers) + ".");
    else if (["e4", "d4", "e5", "d5"].includes(m.to))
      lines.push("Der Zug besetzt das Zentrum und nimmt dem Gegner Raum.");
    else if ("nb".includes(m.piece) && "18".includes(m.from[1]))
      lines.push(
        "Eine Leichtfigur kommt ins Spiel. Prüfe, welche Felder sie jetzt kontrolliert.",
      );
    else {
      const covered = g
        .board()
        .flat()
        .filter(
          (p) =>
            p &&
            p.color === m.color &&
            g.attackers(p.square, m.color).includes(m.to),
        );
      lines.push(
        covered.length
          ? "Die Figur deckt jetzt " + list(covered.map((p) => p.square)) + "."
          : "Prüfe, welche Linien durch das freie Feld " +
              m.from +
              " geöffnet wurden.",
      );
    }
  }
  return lines.join(" ");
}
export function answer(g, question, best, deferHints = false) {
  const q = question.toLowerCase().replace(/([a-h])\s+([1-8])/g, "$1$2");
  const fields = q.match(/[a-h][1-8]/g) || [];
  const s = fields.at(-1),
    p = g.get(s || "a1");
  const history = g.history({ verbose: true });
  const last = /mein|meine/.test(q)
    ? history.findLast((m) => m.color === "w")
    : history.at(-1);
  if (last && s === last.to && /warum|wieso|erklär|bewert/.test(q))
    return label(last) + ". " + explain(last);
  if (/letzt|warum|wieso|mein zug|erklär|bewert/.test(q) && !s)
    return last
      ? label(last) + ". " + explain(last)
      : "Noch kein Zug. Tippe auf einen weißen Bauern und dann auf ein markiertes Feld.";
  if (/rochad/.test(q))
    return (
      "Bei der Rochade zieht der König zwei Felder zum Turm, der Turm überspringt ihn. Beide müssen noch ungezogen und der Weg frei sein. Der König darf weder im Schach stehen noch ein angegriffenes Feld überqueren oder dort landen. " +
      (g.moves().some((m) => m.startsWith("O-O"))
        ? "Jetzt möglich."
        : "Jetzt nicht möglich.")
    );
  if (/passant/.test(q))
    return "Nach einem Doppelschritt neben deinen Bauern darfst du ihn direkt im nächsten Zug so schlagen, als wäre er nur ein Feld vorgerückt.";
  if (/schachmatt|was ist schach/.test(q))
    return "Schach bedeutet, dass der König angegriffen ist. Fliehe, schlage die angreifende Figur oder blockiere den Angriff. Gibt es keine legale Rettung, ist es Matt.";
  if (s && /deck|steht|greift|bedroht|sicher|kontroll/.test(q))
    return (
      s +
      " · " +
      (p ? side(p.color) + " – " + names[p.type] : "frei") +
      ".\nKontrolle durch Weiß: " +
      list(g.attackers(s, "w")) +
      ". Schwarz: " +
      list(g.attackers(s, "b")) +
      "."
    );
  if (end(g)) return end(g);
  const moves = g.moves({ verbose: true });
  if (s) {
    if (fields.length === 1 && p?.color === g.turn())
      return (
        names[p.type] +
        " auf " +
        s +
        ". " +
        rules[p.type] +
        " Legale Ziele: " +
        list([...new Set(moves.filter((m) => m.from === s).map((m) => m.to))]) +
        "."
      );
    const options = moves.filter(
      (m) => m.to === s && (fields.length < 2 || m.from === fields[0]),
    );
    const m =
      options.find((m) => q.includes(names[m.piece].toLowerCase())) ||
      options.find((m) => q.includes(m.san.toLowerCase())) ||
      options[0];
    if (!m)
      return (
        "Dieser Zug ist für " +
        side(g.turn()) +
        " nicht legal. Wähle die Ausgangsfigur auf dem Brett, um ihre möglichen Ziele zu sehen."
      );
    const trial = new Chess(m.after);
    const reply = suggest(m.after, 2);
    return (
      label(m) +
      ". " +
      explain(m) +
      (reply
        ? " Eine mögliche Antwort ist " + label(trial.move(reply)) + "."
        : "")
    );
  }
  if (/droh|gefahr|angriff|aufpassen|bedroh/.test(q)) {
    if (g.inCheck())
      return (
        "Du stehst im Schach. Mögliche Antworten: " +
        list(moves.map(label)) +
        "."
      );
    const targets = g
      .board()
      .flat()
      .filter((p) => p && p.color === "w" && g.isAttacked(p.square, "b"));
    return targets.length
      ? "Schwarz greift an: " +
          list(
            targets.map(
              (p) =>
                names[p.type] +
                " " +
                p.square +
                (g.isAttacked(p.square, "w") ? " (gedeckt)" : " (ungedeckt)"),
            ),
          ) +
          ". Prüfe vor dem Wegziehen, ob du zurückschlagen kannst."
      : "Keine weiße Figur ist direkt angegriffen. Achte auf mögliche Schachgebote im nächsten Zug.";
  }
  const piece = Object.keys(names).find((k) =>
    q.includes(names[k].toLowerCase()),
  );
  if (piece) return rules[piece];
  if (/zentrum/.test(q))
    return (
      "Das Zentrum besteht aus d4, e4, d5 und e5. Von dort erreichen deine Figuren viele Felder. Weiß kontrolliert aktuell: " +
      list(["d4", "e4", "d5", "e5"].filter((s) => g.isAttacked(s, "w"))) +
      "."
    );
  if (/material|vorn|führt|steht besser/.test(q)) {
    const sum = g
      .board()
      .flat()
      .reduce(
        (n, p) =>
          p
            ? n +
              (p.color === "w" ? 1 : -1) *
                { p: 1, b: 3, n: 3, r: 5, q: 9, k: 0 }[p.type]
            : n,
        0,
      );
    return (
      (sum
        ? (sum > 0 ? "Weiß" : "Schwarz") +
          " hat einen Materialvorteil von " +
          Math.abs(sum) +
          " Bauernwerten."
        : "Das Material ist ausgeglichen.") +
      " Auch Königssicherheit und Figurenaktivität zählen."
    );
  }
  if (
    /tipp|zug|zieh|spiel|hilf|best|plan|weiter|machen|empf|anfang|beginn|idee|soll/.test(
      q,
    )
  ) {
    if (deferHints) return null;
    if (!best) return "Ich berechne einen Vorschlag. Frag gleich noch einmal.";
    const m = new Chess(g.fen()).move(best);
    return "Versuche " + label(m) + ". " + explain(m);
  }
  return "Ich verstehe vor allem Schachfragen. Frag etwa „Was droht?“, „Wer deckt e4?“, „Wie zieht der Springer?“ oder „Was wäre mit e2 e4?“";
}
