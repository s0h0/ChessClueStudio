import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { missions } from "../src/learning/catalogue";
import { adventures } from "../src/learning/adventures";
import { Welcome } from "../src/learning/Welcome";

vi.mock("../src/learning/profile", () => ({
  getSetting: () => "",
  learningStats: () => ({ done: missions.length, retry: "old", xp: 100 }),
}));
it("offers the next adventure before retrying earlier mistakes", () => {
  const view = renderToStaticMarkup(<Welcome />);
  expect(view).toContain(adventures[0].group[1]);
  expect(view).toContain('href="#learn/start">Weiterlernen');
  expect(view).not.toContain("Fehler wiederholen");
});
