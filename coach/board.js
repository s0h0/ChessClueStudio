import { SQUARES } from "chess.js";
import { names } from "./tutor.js";
const board = document.querySelector("#board");
const $ = (s) => document.querySelector(s);
let selected,
  cursor = "e2";
export function clearBoard() {
  selected = null;
}
export function renderBoard({ game, player, last, locked, play, lines = [] }) {
  const draw = () => renderBoard({ game, player, last, locked, play, lines });
  const order = player === "w" ? SQUARES : [...SQUARES].reverse();
  if (locked) selected = null;
  const focused = document.activeElement.dataset.square;
  const legal = selected ? game.moves({ square: selected, verbose: true }) : [];
  board.replaceChildren();
  order.forEach((s, i) => {
    const p = game.get(s),
      button = document.createElement("button");
    const target = legal.some((m) => m.to === s);
    button.dataset.square = s;
    button.tabIndex = s === cursor ? 0 : -1;
    button.setAttribute("aria-pressed", String(selected === s));
    button.onfocus = () => {
      const previous = board.querySelector('[tabindex="0"]');
      if (previous) previous.tabIndex = -1;
      cursor = s;
      button.tabIndex = 0;
    };
    button.onkeydown = (event) => {
      const delta = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[
        event.key
      ];
      if (!delta) return;
      event.preventDefault();
      if ((delta === -1 && i % 8 === 0) || (delta === 1 && i % 8 === 7)) return;
      board.children[i + delta]?.focus();
    };
    button.className = [
      (i + (i >> 3)) % 2 ? "dark" : "",
      last && [last.from, last.to].includes(s) ? "moved" : "",
      selected === s ? "chosen" : "",
      target ? "target" : "",
      p?.type === "k" && p.color === game.turn() && game.inCheck()
        ? "check"
        : "",
    ].join(" ");
    button.setAttribute(
      "aria-label",
      s +
        (p
          ? " " + (p.color === "w" ? "Weiß " : "Schwarz ") + names[p.type]
          : "") +
        (target ? " Zielfeld" : ""),
    );
    button.innerHTML =
      (i % 8 === 0 ? "<em>" + s[1] + "</em>" : "") +
      (i >= 56 ? "<b>" + s[0] + "</b>" : "");
    if (p) {
      const piece = document.createElement("piece");
      piece.className =
        ["pawn", "rook", "knight", "bishop", "queen", "king"][
          "prnbqk".indexOf(p.type)
        ] +
        " " +
        (p.color === "w" ? "white" : "black");
      button.append(piece);
    }
    button.onclick = () => {
      if (game.isGameOver() || locked || game.turn() !== player) return;
      if (target) {
        const move = { from: selected, to: s };
        selected = null;
        if (legal.some((m) => m.to === s && m.promotion)) {
          const dialog = $("#promotion");
          dialog.returnValue = "";
          dialog.onclose = () => {
            if (dialog.returnValue)
              play({ ...move, promotion: dialog.returnValue });
          };
          dialog.showModal();
        } else play(move);
      } else {
        selected = p?.color === player && selected !== s ? s : null;
        draw();
      }
    };
    board.append(button);
    if (s === focused) button.focus({ preventScroll: true });
  });

  const point = (s) => [
    (order.indexOf(s) % 8) * 100 + 50,
    Math.floor(order.indexOf(s) / 8) * 100 + 50,
  ];
  $("#arrows").innerHTML = lines
    .map(([a, b, role], i) => {
      const [x, y] = point(a),
        [u, v] = point(b);
      const color = {
        candidate: "#a45b00",
        solution: "#7232ad",
        threat: "#ba2042",
        defense: "#7232ad",
      }[role];
      const elbow =
        Math.abs(x - u) * Math.abs(y - v) === 20000
          ? Math.abs(x - u) > 100
            ? [u, y]
            : [x, v]
          : null;
      const dash =
        role === "threat" ? "20 10" : role === "defense" ? "5 10" : "none";
      return `<defs><marker id="tip${i}" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto"><path d="M0 0L4 2L0 4Z" fill="${color}"/></marker></defs><circle cx="${x}" cy="${y}" r="43" fill="none" stroke="${color}" stroke-width="7"/><polyline points="${x},${y} ${elbow || ""} ${u},${v}" fill="none" stroke="${color}" stroke-dasharray="${dash}" stroke-width="10" marker-end="url(#tip${i})"/>`;
    })
    .join("");
}
