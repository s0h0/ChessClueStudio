import { it, expect } from "vitest";
import { migrate } from "../src/exchange";
import { legacyText } from "../src/legacy";
import { mediaSlots, restoreMedia } from "../src/legacyMedia";
import { issues } from "../src/model";

it("converts allowed formatting without evaluating unknown HTML", () => {
  expect(
    legacyText(
      '<b>Go</b><br/><span class="highlightRed">a</span> &amp; <span class="highlightBlue">b</span>',
    ),
  ).toEqual({ text: "[focus|Go]\n[threat|a] & [focus|b]", supported: true });
  expect(legacyText('<img src="https://invalid">')).toEqual({
    text: "",
    supported: false,
  });
  expect(legacyText("<b>unfinished").supported).toBe(false);
});
it("restores shared images atomically by filename and keeps original fields", async () => {
  const raw = {
    ID: "a",
    Module: "A",
    Topic: "test",
    QuestionType: "MultipleChoise",
    Difficulty: "2",
    QuestionText: "<b>Pick</b>",
    QuestionTextDE: "Wähle",
    AnswearText: "Yes",
    AnswearTextDE: "Ja",
    QuestionOptions: "A.png#B.png",
    QuestionOptionsDE: "A.png#B.png",
    QuestionIndex: "0",
    QuestionImage: "a.png",
    AnswearImage: "c.PNG",
  };
  const p = migrate([Object.keys(raw), Object.values(raw)]);
  const c = p.cards[0];
  expect(c.mapped).toBe(true);
  expect(c.approved).toBe(false);
  expect(c.legacy).toEqual(raw);
  expect(c.options[0].text.en).toBe("Diagram 1");
  expect(issues(c, p).filter((s) => s.startsWith("Missing"))).toHaveLength(4);
  const read = async () => "data:image/png;base64,AA==";
  await expect(
    restoreMedia([c], [{ name: "a.png" }, { name: "A.PNG" }], read),
  ).rejects.toThrow("Duplicate");
  expect(c.picture).toBeUndefined();
  expect(
    await restoreMedia(
      [c],
      ["A.PNG", "b.png", "c.png"].map((name) => ({ name })),
      read,
    ),
  ).toBe(4);
  expect(mediaSlots(c).every((s) => s.value)).toBe(true);
  expect(issues(c, p)).toEqual([]);
});
it.each([
  { AnswerFenStyle: "c5,p,opacity,0.2" },
  { QuestionArrow: "a1,z8,red" },
  { QuestionFENcoloring: "a1#blue#b2" },
  { AnswearFEN: "", AnswerArrow: "a1,a2,red" },
])("flags lossy annotations %o", (fields) => {
  const raw = {
    ID: "a",
    Module: "A",
    Topic: "test",
    QuestionType: "Diagram",
    Difficulty: "2",
    QuestionFEN: "8/8/8/8/8/8/8/8",
    AnswearFEN: "8/8/8/8/8/8/8/8",
    ...fields,
  };
  const p = migrate([Object.keys(raw), Object.values(raw)]);
  expect(p.cards[0].mapped).toBe(false);
  expect(issues(p.cards[0], p).join(" ")).toMatch(
    /Unsupported|Invalid|Annotations without/,
  );
});

it("imports bilingual Text as unapproved knowledge without inventing rewards", () => {
  const raw = {
    ID: "synthetic",
    Module: "A",
    Topic: "test",
    QuestionType: "Text",
    Difficulty: "0",
    QuestionText: "Example",
    QuestionTextDE: "Beispiel",
    AnswearText: "Yes",
    AnswearTextDE: "Ja",
  };
  for (const difficulty of ["0", "3"]) {
    const row = { ...raw, Difficulty: difficulty };
    const project = migrate([Object.keys(row), Object.values(row)]);
    const c = project.cards[0];
    expect(c).toMatchObject({
      kind: "knowledge",
      legacy: row,
      approved: false,
      question: { en: "Example", de: "Beispiel" },
      answer: { en: "Yes", de: "Ja" },
      difficulty: +difficulty,
      editions: [{ points: +difficulty, level: +difficulty }],
    });
    expect(issues(c, project)).toContain("Add a verifiable source URL");
    c.source = "https://example.org/test";
    expect(issues(c, project).some((msg) => msg.includes("unrated"))).toBe(
      difficulty === "0",
    );
  }
  for (const change of [
    { QuestionType: "Image" },
    { Difficulty: "" },
    { Difficulty: "-1" },
    { QuestionType: "Unknown" },
  ]) {
    const row = { ...raw, ...change };
    expect(() => migrate([Object.keys(row), Object.values(row)])).toThrow();
  }
});
