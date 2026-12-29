import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { missions } from "../src/learning/catalogue";
import { progressKey, form, record } from "../src/learning/mastery";
import { adventures, pathKey } from "../src/learning/adventures";
import { example } from "../src/pool/engine";
import { sets } from "../src/pool/catalogue";
test("dashboard, learning and shop fit four widths with reduced motion", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["suite", "learn", "kaufen"]) {
    await page.goto("/#" + route);
    const root = page.locator(
      { suite: ".suite-start", learn: ".academy", kaufen: "#kaufen" }[route]!,
    );
    await expect(root).toBeVisible();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      expect(
        await page.evaluate(() => document.body.scrollWidth),
        route + width,
      ).toBeLessThanOrEqual(width);
      if (route === "suite") {
        await expect(page.locator(".welcome .clue-badge")).toHaveCSS(
          "animation-name",
          "none",
        );
        const demo = page.locator(".first-move img");
        await expect(demo).toHaveCSS("animation-name", "none");
        await expect(demo).toHaveAttribute("src", /first-move\.png$/);
      }
      if (route === "kaufen")
        await expect
          .poll(() =>
            root
              .locator("article img")
              .evaluateAll(
                (els) =>
                  els.filter((e) => {
                    const image = e as HTMLImageElement;
                    return (
                      image.complete &&
                      image.naturalWidth > 0 &&
                      (!!image.srcset || image.naturalWidth >= 800)
                    );
                  }).length,
              ),
          )
          .toBe(6);
      if (info.project.name === "chromium")
        await info.attach(route + "-" + width, {
          body: await page.screenshot({ animations: "disabled" }),
          contentType: "image/png",
        });
      if (process.env.VERIFY_VISUALS === "1")
        await expect(page).toHaveScreenshot(route + "-" + width + ".png", {
          maxDiffPixelRatio: 0.005,
          animations: "disabled",
        });
      const audit = await new AxeBuilder({ page }).analyze();
      expect(
        audit.violations
          .filter((v) => v.impact === "critical")
          .map((v) => v.id),
      ).toEqual([]);
    }
  }
});
test("adventures 3–9 play through with persistence", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/");
  await page.evaluate(
    ([key, log]) => localStorage.setItem(key as string, JSON.stringify(log)),
    [
      progressKey,
      missions.flatMap((m) =>
        form(m, 0).map((c) => record(c, "checkpoint", true, false, 0)),
      ),
    ],
  );
  await page.reload();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const p of adventures) {
    await expect(page.locator(".trail-map [aria-current=step]")).toContainText(
      p.group[1],
    );
    await page.locator(".trail-go").click();
    const path = page.locator(".adventure");
    await expect(path.locator("h1")).toContainText(p.group[1]);
    for (const [j, e] of p.tasks.entries()) {
      const q = path.locator(".pool-question");
      await expect(q).toHaveAttribute("data-id", e.family);
      if (j % 3 !== 0 || j >= p.tasks.length - 5) {
        const answer = example(e);
        if (["fact", "status"].includes(e.format))
          await q.locator('[data-response="' + answer + '"]').click();
        else {
          for (const sq of answer.split(" "))
            await q
              .locator('[data-square="' + sq + '"]')
              .click({ timeout: 3000 });
          if (e.format === "unicorn" || sets.includes(e.format))
            await q.getByText("Prüfen", { exact: true }).click();
        }
      }
      await expect(q.locator(".pool-result")).toHaveAttribute(
        "data-result",
        "right",
      );
      await path.getByRole("button", { name: "Weiter", exact: true }).click();
    }
    await expect(path.getByRole("status")).toContainText("Geschafft");
    await page.locator(".suite-home").click();
    await expect(page.locator(".clueWelcome")).toBeVisible();
    await page.reload();
  }
  expect(
    await page.evaluate(
      (k) => JSON.parse(localStorage.getItem(k)!).length,
      pathKey,
    ),
  ).toBe(adventures.reduce((n, p) => n + p.tasks.length, 0));
});
test("an incorrect checkpoint persists before revealing the answer", async ({
  page,
}) => {
  const p = adventures[0],
    log = p.tasks.slice(0, -5).map((e, sequence) => ({
      id: e.family,
      answer: example(e),
      help: false,
      sequence,
      attempt: crypto.randomUUID(),
      revision: p.revision,
    }));
  await page.goto("/");
  await page.evaluate(
    ({ pathKey, progressKey, log, base }) => {
      localStorage.setItem(pathKey, JSON.stringify(log));
      localStorage.setItem(progressKey, JSON.stringify(base));
    },
    {
      pathKey,
      progressKey,
      log,
      base: missions.flatMap((m) =>
        form(m, 0).map((c) => record(c, "checkpoint", true, false, 0)),
      ),
    },
  );
  await page.reload();
  await page.locator(".trail-go").click();
  const q = page.locator(".adventure .pool-question");
  await q.locator('[data-square="a1"]').click();
  await q.getByText("Prüfen", { exact: true }).click();
  await expect(q.locator(".pool-result")).toHaveAttribute(
    "data-result",
    "review",
  );
  await page.reload();
  await page.locator(".trail-go").click();
  await expect(q).toHaveAttribute("data-id", p.alternate[0].family);
});
