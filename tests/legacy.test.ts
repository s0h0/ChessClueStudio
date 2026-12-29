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
