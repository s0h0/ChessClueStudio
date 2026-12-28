import { expect, it } from "vitest";
import { roomCode, roomURL } from "../src/online/invitation";
import { validCode } from "../src/online/game";

it.each([
  "abc def",
  "abc-def",
  "ABCDEF",
  "https://example.test/spiel/#spielen/raum/abcDEF",
  "https://example.test/#spielen/raum/AB%43DEF?from=x",
  " #spielen/raum/ABCDEF/ ",
])("extracts a room from %s", (input) => {
  expect(roomCode(input)).toBe("ABCDEF");
});
it.each([
  "abcdefg",
  "abc0ef",
  "https://example.test/#spielen/live/abcdef",
  "%zz",
  "1-O-I",
  "https://example.test/spiel/",
])("never truncates %s to a valid code", (input) => {
  expect(validCode(roomCode(input))).toBe(false);
});
it("excludes the source query and hash from shared links", () => {
  expect(
    roomURL(new URL("https://example.test/spiel/?private=1#start"), "ABCDEF"),
  ).toBe("https://example.test/spiel/#spielen/raum/ABCDEF");
});
