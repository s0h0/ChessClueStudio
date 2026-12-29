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
  await page.getByRole("button", { name: "Next hint" }).click();
  await expect(hint).toHaveCount(1);
  await expect(page.locator(".card-hint")).toHaveCount(2);
  await expect(page.locator(".right,[data-role=solution]")).toHaveCount(0);
  await page.getByRole("button", { name: "Black", exact: true }).click();
  await expect(
    page.locator(".pool-result").first().locator(".answer-token.wrong"),
  ).toHaveText("Black");
  await expect(
    page.locator(".pool-result").first().locator(".answer-token.right"),
  ).toHaveText("White");
  await expect(page.locator(".reason .card-term.right")).toHaveText([
    "White",
    "white king",
  ]);
  await expect(page.locator("#root")).not.toContainText(/##|<script|<img/);
  expect(errors).toEqual([]);
  const fronts = page.locator('#print svg[aria-label="Front"]');
  const backs = page.locator('#print svg[aria-label="Back"]');
  await expect(fronts).toHaveCount(2);
  await expect(
    fronts.locator("[data-role=solution],[data-print-hint]"),
  ).toHaveCount(0);
  await expect(backs.locator("[data-from=e2][data-to=e4]")).toHaveCount(2);
  await expect(backs.locator("[data-print-hint]")).toHaveCount(2);
  if (browserName === "chromium") {
    const download = page.waitForEvent("download");
    await page.evaluate(() => (window as any).printProof());
    const file = info.outputPath("studio.pdf");
    await (await download).saveAs(file);
    const pages = execFileSync("pdftotext", ["-layout", file, "-"], {
      encoding: "utf8",
    }).split("\f");
    expect(pages).toHaveLength(5);
    for (let i = 0; i < 4; i++) {
      const preview = (i % 2 ? backs : fronts).nth(Math.floor(i / 2));
      const box = await preview.evaluate((svg) => {
        const board = svg.querySelector("[data-board-mm]")!;
        const group = board.querySelector("[data-from=d5]")!
          .parentElement as unknown as SVGGElement;
        const t = (svg as SVGSVGElement)
          .getScreenCTM()!
          .inverse()
          .multiply(group.getScreenCTM()!);
        return { x: t.e, y: t.f, cell: t.a };
      });
      const base = info.outputPath("side-" + i);
      execFileSync(
        "pdftoppm",
        [
          "-q",
          "-singlefile",
          "-r",
          "254",
          "-f",
          String(i + 1),
          "-l",
          String(i + 1),
          file,
          base,
        ],
        { stdio: "pipe" },
      );
      const ppm = readFileSync(base + ".ppm");
      const header = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(
        ppm.subarray(0, 50).toString(),
      )!;
      const width = Number(header[1]);
      const pixels = ppm.subarray(header[0].length);
      function hits(file: number, rank: number, color: number[]) {
        const x = Math.round(
          (box.x + box.cell * (i < 2 ? file : 8 - file)) * 10,
        );
        const y = Math.round(
          (box.y + box.cell * (i < 2 ? rank : 8 - rank)) * 10,
        );
        let count = 0;
        for (let dy = -6; dy <= 6; dy++)
          for (let dx = -6; dx <= 6; dx++) {
            const offset = 3 * ((y + dy) * width + x + dx);
            if (color.every((v, k) => Math.abs(pixels[offset + k] - v) < 15))
              count++;
          }
        return count;
      }
      expect(hits(3.08, 3.5, [18, 102, 171])).toBeGreaterThan(5);
      const shaft = hits(4.5, 5.5, [87, 50, 160]);
      if (i % 2) expect(shaft).toBeGreaterThan(10);
      else expect(shaft).toBe(0);

      if (i % 2) expect(pages[i]).toMatch(/Pawn/);
      else expect(pages[i]).not.toMatch(/Pawn|e2.?.?e4/);
    }
  }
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
