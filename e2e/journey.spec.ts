import { expect, test } from "@playwright/test";

test("Journey links to the Suite plan and backlog", async ({ page }) => {
  await page.goto("/journey/");
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    for (const [name, path] of [
      ["Masterplan #23", "docs/MASTERPLAN_23.md"],
      ["63 Aufgaben für die Suite", "TODO.md"],
    ]) {
      const link = page.getByRole("link", { name });
      await expect(link).toHaveAttribute(
        "href",
        "https://github.com/s0h0/ChessClueStudio/blob/main/" + path,
      );
      await link.focus();
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport({ ratio: 1 });
    }
  }
});
