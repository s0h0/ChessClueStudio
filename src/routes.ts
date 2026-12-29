export const menu = [
  ["#learn", "Lernen"],
  ["#analysepartie", "Analysepartie"],
  ["#spielen", "Mehrspieler"],
  ["#coach", "KI-Coach"],
  ["#kartenspiele", "Card Game"],
  ["#regeln", "Regeln"],
  ["#arbeitsblaetter", "Arbeitsblätter"],
  ["#kaufen", "Shop"],
] as const;
export const routes = [
  "#suite",
  ...menu.map(([href]) => href),
  "#kartenspiele/basics",
  "#learn/start",
  "#learn/entdeckerrunde",
  "#learn/einzelspieler",
  "#coach/berichte",
  "#train",
  "#start",
  "#probieren",
  "#spielen/lokal",
  "#spielen/raum",
  "#spielen/raum/:code",
  "#spielen/v1/:id",
  "#admin",
  "#studio",
  "#modern",
  "#design",
  "#verkaufsplan",
] as const;
export function publicRoute(hash: string) {
  if (!hash) return "#suite";
  if (hash === "#learn/start") return "#learn";
  if (["#modern", "#studio", "#design"].includes(hash)) return "";
  if (hash.startsWith("#spielen/")) return hash;
  return routes.some((r) => r === hash) ? hash : "";
}
export function navTarget(hash: string) {
  if (hash === "#train" || hash === "#learn/start") return "#learn";
  if (hash === "#start") return "#spielen";
  if (hash === "#probieren") return "#regeln";
  return hash.split("/")[0];
}
