import { Chess } from "chess.js";

function opening(moves) {
  const board = new Chess();
  for (const move of moves.split(" ")) board.move(move);
  return board.fen();
}

export const drills = {
  trap: [
    {
      fen: opening("e4 e5 Bc4 Nc6 Qh5 Nf6"),
      goal: "Schwarz greift deine Dame an. Kannst du die Partie sofort entscheiden?",
      hints: [
        "Suche nach einem schwachen Bauern neben dem König.",
        "Die Dame und der Läufer auf c4 zielen auf dasselbe Feld.",
      ],
      move: "h5f7",
      why: "Schäfermatt! Der Läufer auf c4 schützt die Dame auf f7. Der König kann sie nicht schlagen.",
    },
    {
      fen: opening("e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7"),
      goal: "Schwarz hat deine Dame genommen. Finde das Matt in einem Zug.",
      hints: [
        "Die eigenen Figuren nehmen dem schwarzen König fast alle Fluchtfelder.",
        "Der Springer auf c3 kann mit Schach ins Zentrum springen.",
      ],
      move: "c3d5",
      why: "Das Légal-Matt! Die beiden Springer und der Läufer schließen den König ein. Die erbeutete Dame hilft Schwarz nicht mehr.",
    },
  ],
  fork: [
    {
      fen: "r3k3/5ppp/8/1N6/8/8/5PPP/6K1 w - - 0 1",
      goal: "Greife König und Turm gleichzeitig an.",
      hints: [
        "Suche zuerst nach Schachgeboten.",
        "Der Springer auf b5 erreicht ein Feld zwischen den beiden Zielen.",
      ],
      move: "b5c7",
      why: "Springergabel! Der König muss weichen. Danach kannst du den Turm auf a8 schlagen.",
    },
    {
      fen: "3k3r/ppp5/8/6N1/8/8/PPP5/1K6 w - - 0 1",
      goal: "Gewinne mit einem Doppelangriff Material.",
      hints: [
        "Ein Schach lässt Schwarz keine Zeit für einen Turmzug.",
        "Prüfe, wo dein Springer auf der siebten Reihe Schach geben kann.",
      ],
      move: "g5f7",
      why: "Der Springer greift König und Turm an. Nach dem Königszug fällt der Turm auf h8.",
    },
  ],
  mate: [
    {
      fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
      goal: "Setze Schwarz mit einem Zug matt.",
      hints: [
        "Die schwarzen Bauern versperren dem König den Weg.",
        "Nutze die offene d-Linie mit deinem Turm.",
      ],
      move: "d1d8",
      why: "Grundreihenmatt! Der Turm kontrolliert die achte Reihe und die Bauern blockieren die Flucht.",
    },
    {
      fen: "1k3r2/ppp5/8/8/8/8/6PP/5RK1 w - - 0 1",
      goal: "Finde das Matt in einem Zug trotz des schwarzen Turms.",
      hints: [
        "Der schwarze König hat kein Luftloch.",
        "Entferne den Verteidiger auf der achten Reihe mit Schach.",
      ],
      move: "f1f8",
      why: "Dein Turm schlägt den Verteidiger und setzt gleichzeitig auf der Grundreihe matt.",
    },
  ],
};
