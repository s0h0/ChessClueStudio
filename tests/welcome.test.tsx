import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { missions } from "../src/learning/catalogue";
import { adventures } from "../src/learning/adventures";
import { Welcome } from "../src/learning/Welcome";

it("offers the next adventure before retrying earlier mistakes", () => {
  const view = renderToStaticMarkup(
    <Welcome
      lang="de"
      embedded
      history={[]}
      stats={{
        done: missions.length,
        next: 0,
        xp: 100,
        assisted: 0,
        independent: 20,
        retry: "old",
      }}
      next={0}
      pathStep={0}
      proceed={vi.fn()}
      begin={vi.fn()}
      quiz={vi.fn()}
      choosePath={vi.fn()}
    />,
  );
  expect(view).toContain(adventures[0].group[1]);
  expect(view).toContain("Lernpfad fortsetzen");
  expect(view).not.toContain("Fehler wiederholen");
});
