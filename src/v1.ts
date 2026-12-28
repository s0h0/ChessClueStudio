export type Level = 1 | 2 | 3 | 4 | 5;
export type Stage = "P1" | "P2" | "P3" | "P4" | "P5";
export type Localized = Record<string, string>;
export type Square =
  `${"a" | "b" | "c" | "d" | "e" | "f" | "g" | "h"}${Level | 6 | 7 | 8}`;
export type Role =
  | "focus"
  | "candidate"
  | "legal"
  | "threat"
  | "defense"
  | "correct"
  | "incorrect"
  | "solution"
  | "neutral";
export interface BoardScene {
  fen: string;
  kind: "teaching" | "playable";
  orientation: "white" | "black";
  highlights: { square: Square; role: Role }[];
  arrows: { from: Square; to: Square; role: Role }[];
}
export interface Card {
  schemaVersion: 1;
  id: string;
  moduleIds: string[];
  objectiveId: string;
  deckId: string;
  difficulty: Level;
  deckDifficulty: Level;
  rewardPoints: Level;
  instructionalStage: Stage;
  question: Localized;
  answer: Localized;
  explanation: Localized;
  hints: Localized[];
  options?: { id: string; text: Localized; correct: boolean }[];
  questionBoard?: BoardScene;
  solutionBoard?: BoardScene;
  reviewStatus: "draft" | "reviewed" | "approved";
}
