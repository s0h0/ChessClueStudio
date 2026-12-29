import { test, expect } from "@playwright/test";

test("admin pairs both sides, filters and navigates within the deck", async ({
  page,
}) => {
  await page.goto("/#admin");
  const count = page.locator(".review-pager b");
  const deck = page.getByLabel("Deck", { exact: true });
  const goal = page.getByLabel("Lernziel", { exact: true });
  const prev = page.getByRole("button", { name: "Zurück" });
  const next = page.getByRole("button", { name: "Weiter" });
  await expect(count).toHaveText("1 von 408");
  await expect(page.locator("figcaption")).toHaveText([
    "Vorderseite",
    "Rückseite",
  ]);
  const faces = page.locator(".proof-card");
  await expect(faces.first()).toContainText("blauen");
  await expect(faces.last()).toContainText("Hell.");
  await deck.selectOption("mini-02");
  await expect(count).toHaveText("1 von 32");
  await goal.selectOption("Abschluss");
  await expect(count).toHaveText("1 von 4");
  await expect(prev).toBeDisabled();
  await next.click();
  await expect(count).toHaveText("2 von 4");
  await page.keyboard.press("ArrowRight");
  await next.click();
  await expect(next).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await prev.click();
  await expect(count).toHaveText("2 von 4");
  await deck.selectOption("mini-03");
  await expect(goal).toHaveValue("");
  await expect(count).toHaveText("1 von 48");
  await page.setViewportSize({ width: 390, height: 840 });
  const [a, b] = await faces.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect()),
  );
  expect(a.top).toBeCloseTo(b.top);
  expect(a.right).toBeLessThan(b.left);
  expect(b.right).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Rückseite vergrößern" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(
    await dialog.locator(".proof-card").evaluate((el) => el.clientWidth),
  ).toBeGreaterThan(330);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(count).toHaveText("1 von 48");
});
