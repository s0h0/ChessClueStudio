import { accepts, available, capacityFor, draw } from "../pool/engine";
import type { Exercise } from "../pool/catalogue";
import { validName, type Profile } from "../online/game";

export const decks = ["Gemischt", "Grundlagen", "Taktik", "Wissen"] as const;
export type Deck = (typeof decks)[number];
export type Seat = Profile & { deck: Deck };
export type Setup = {
  seats: Seat[];
  rounds: 5 | 10;
  team: boolean;
  hints: boolean;
};
export type Match = {
  setup: Setup;
  cards: Exercise[];
  answers: string[];
  step: "pass" | "question" | "feedback" | "scores";
};

export const roundValue = (round: number) => ((round - 1) % 5) + 1;
export const teamTarget = ({ rounds, seats }: Setup) =>
  Math.ceil(rounds * seats.length * 3 * 0.6);
export function problem({ seats, rounds }: Setup) {
  if (seats.length < 2 || seats.length > 6)
    return "Spielt mit zwei bis sechs Personen.";
  const names = seats.map((p) => p.name.trim().normalize("NFC"));
  const invalid = names.findIndex((n) => !validName(n));
  if (invalid >= 0)
    return (
      "Platz " +
      (invalid + 1) +
      " braucht einen Rufnamen. Beginne mit einem Buchstaben und verwende höchstens 16 Zeichen."
    );
  if (new Set(names.map((n) => n.toLowerCase())).size !== seats.length)
    return "Wählt unterschiedliche Rufnamen.";
  for (const deck of decks) {
    if (
      seats.filter((p) => p.deck === deck).length * rounds >
      capacityFor(available(deck))
    )
      return (
        "Für " +
        deck +
        " reichen die verschiedenen Karten nicht. Wählt fünf Runden oder ein anderes Thema."
      );
  }
}

export function deal(setup: Setup, previous: Exercise[] = []): Match {
  const error = problem(setup);
  if (error) throw Error(error);
  const seats = setup.seats.map((p) => ({
    ...p,
    name: p.name.trim().normalize("NFC"),
  }));
  const cards: Exercise[] = [];
  const families = new Set<string>(),
    boards = new Set<string>();
  // Allocate narrow decks first. The mixed deck overlaps both chess decks.
  for (const deck of ["Grundlagen", "Taktik", "Wissen", "Gemischt"] as const) {
    for (const [index, seat] of seats.entries()) {
      if (seat.deck !== deck) continue;
      const candidates = available(deck).filter(
        (e) =>
          !families.has(e.family) &&
          !boards.has(e.card.front[0]?.fen.split(" ")[0]),
      );
      draw(deck, setup.rounds, previous, Math.random, candidates).forEach(
        (e, i) => {
          families.add(e.family);
          if (e.card.front.length)
            boards.add(e.card.front[0].fen.split(" ")[0]);
          cards[i * seats.length + index] = e;
        },
      );
    }
  }
  return { setup: { ...setup, seats }, cards, answers: [], step: "pass" };
}
export function turn(m: Match) {
  const index = Math.max(
    0,
    m.answers.length - Number(m.step === "feedback" || m.step === "scores"),
  );
  const round = Math.floor(index / m.setup.seats.length);
  const seat = index % m.setup.seats.length;
  return {
    index,
    seat,
    player: m.setup.seats[seat],
    round: round + 1,
    points: roundValue(round + 1),
    card: m.cards[index],
  };
}
export type Event =
  { type: "reveal" | "next" } | { type: "answer"; value: string };
export function advance(m: Match, action: Event): Match {
  if (m.step === "pass" && action.type === "reveal")
    return { ...m, step: "question" };
  if (m.step === "question" && action.type === "answer")
    return { ...m, answers: [...m.answers, action.value], step: "feedback" };
  if (action.type === "next") {
    if (m.step === "feedback")
      return {
        ...m,
        step: m.answers.length % m.setup.seats.length === 0 ? "scores" : "pass",
      };
    if (m.step === "scores" && m.answers.length < m.cards.length)
      return { ...m, step: "pass" };
  }
  return m;
}
export function standings(m: Match) {
  const { seats, team } = m.setup;
  const rows = seats.map((player, i) => {
    const history = m.answers.flatMap((answer, j) =>
      j % seats.length === i
        ? [
            accepts(m.cards[j], answer)
              ? roundValue(Math.floor(j / seats.length) + 1)
              : 0,
          ]
        : [],
    );
    return { player, history, score: history.reduce((a, b) => a + b, 0) };
  });
  if (!team) rows.sort((a, b) => b.score - a.score);
  const total = rows.reduce((a, r) => a + r.score, 0);
  const target = teamTarget(m.setup);
  return {
    total,
    target,
    rows: rows.map((r) => ({
      ...r,
      place: 1 + rows.findIndex((x) => x.score === r.score),
    })),
  };
}
