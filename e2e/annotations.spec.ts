import { test, expect } from "@playwright/test";
import { build } from "vite";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
test("hint, safe text, answer spans and diagram proof", async ({
  page,
  browserName,
}, info) => {
  const result = await build({
    configFile: false,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    publicDir: false,
    logLevel: "error",
    build: {
      minify: false,
      write: false,
      lib: {
        entry: "e2e/annotation-fixture.tsx",
        formats: ["iife"],
        name: "proofFixture",
      },
    },
  });
  const code = (Array.isArray(result) ? result[0] : result).output.find(
    (o) => o.type === "chunk",
  )!.code;
  await page.route("**/proof-fixture", (route) =>
    route.fulfill({ contentType: "text/html", body: '<div id="root"></div>' }),
  );
  await page.goto("/proof-fixture");
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addScriptTag({ content: code });
  const heading = page.locator(".pool-question h2");
  await expect(heading).toHaveText(
    "Who starts a game of chess with the first move?",
  );
  const hint = page.getByText(
    "Think about the two colors of the chess pieces.",
    { exact: true },
  );
  await expect(hint).toHaveCount(0);
  await page.getByRole("button", { name: "Hint", exact: true }).click();
  await expect(hint).toHaveCount(1);
  await expect(
    page.locator(".right,[data-role=solution],#root script,#root img[onerror]"),
  ).toHaveCount(0);
  await expect(page.locator("#root")).not.toContainText(/##|<script|<img/);
  await page.getByText("Reveal", { exact: true }).click();
  await expect(page.locator("section .card-term.right")).toHaveText([
    "White",
    "white king",
  ]);
  await expect(page.locator("#root")).not.toContainText(/##|<script|<img/);
  expect(errors).toEqual([]);
  for (const side of ["white", "black"]) {
    const svg = page.locator("#" + side);
    const arrow = svg.locator("[data-from=e2][data-to=e4]");
    await expect(arrow.locator("path").nth(1)).toHaveAttribute(
      "stroke",
      "#5732a0",
    );
    await expect(svg.locator("[data-from=d5] rect")).toHaveAttribute(
      "stroke",
      "#1266ab",
    );
    await expect(svg.locator("[data-from=f6]")).toHaveCount(2);
    await expect(svg.locator("[data-from=b1] path").first()).toHaveAttribute(
      "d",
      /L.*L/,
    );
    if (browserName !== "chromium") continue;
    const base = info.outputPath(side);
    const pdf = await page.evaluate((id) => (window as any).raster(id), side);
    writeFileSync(base + ".pdf", Buffer.from(pdf, "base64"));
    execFileSync("pdftoppm", [
      "-q",
      "-singlefile",
      "-r",
      "72",
      base + ".pdf",
      base,
    ]);
    const bytes = readFileSync(base + ".ppm");
    const header = "P6\n400 400\n255\n";
    expect(bytes.subarray(0, header.length).toString()).toBe(header);
    const pixels = bytes.subarray(header.length);
    const count = (x: number, y: number, r: number, rgb: number[]) => {
      let hits = 0;
      for (let j = y - r; j <= y + r; j++)
        for (let i = x - r; i <= x + r; i++) {
          const offset = 3 * (j * 400 + i);
          if (
            rgb.every((value, k) => Math.abs(pixels[offset + k] - value) < 12)
          )
            hits++;
        }
      return hits;
    };
    const white = side === "white";
    const blue = [18, 102, 171],
      purple = [87, 50, 160];
    // Opposite edges of d5, the two offset shafts on e3 and both arrowheads.
    const x = white ? 175 : 225,
      y = white ? 175 : 225;
    for (const d of [-21, 21])
      expect(count(x + d, y, 4, blue)).toBeGreaterThan(10);
    expect(count(x, y, 7, blue)).toBe(0);
    const file = white ? 225 : 175;
    expect(count(file, white ? 275 : 125, 10, purple)).toBeGreaterThan(70);
    for (const y of white ? [242, 308] : [92, 158])
      expect(count(file, y, 10, purple)).toBeGreaterThan(15);
    execFileSync("pdftoppm", [
      "-q",
      "-gray",
      "-singlefile",
      "-r",
      "72",
      base + ".pdf",
      base,
    ]);
    const gray = readFileSync(base + ".pgm").subarray(-160000);
    expect(
      Math.abs(gray[y * 400 + x] - gray[y * 400 + x + 21]),
    ).toBeGreaterThan(25);
  }
});
