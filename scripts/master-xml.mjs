import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// W3C JSON representation for fn:xml-to-json. Arrays retain order and scalar types.
const escapeXml = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("\r", "&#13;");
function element(value, key, indent = "") {
  const kind =
    value === null
      ? "null"
      : Array.isArray(value)
        ? "array"
        : typeof value === "object"
          ? "map"
          : typeof value;
  const attrs = !indent
    ? ' xmlns="http://www.w3.org/2005/xpath-functions"'
    : key === undefined
      ? ""
      : ' key="' + escapeXml(key) + '"';
  let content = escapeXml(String(value ?? ""));
  if (kind === "map" || kind === "array") {
    content =
      "\n" +
      Object.entries(value)
        .map(([k, v]) =>
          element(v, kind === "map" ? k : undefined, indent + "  "),
        )
        .join("") +
      indent;
  }
  return indent + "<" + kind + attrs + ">" + content + "</" + kind + ">\n";
}
export const masterXml = (project) =>
  '<?xml version="1.0" encoding="UTF-8"?>\n' + element(project);
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  writeFileSync(
    "public/ChessClueMaster.xml",
    masterXml(JSON.parse(readFileSync("public/ChessClueMaster.json", "utf8"))),
  );
