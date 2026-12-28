import { test, expect } from "@playwright/test";

for (const path of ["/", "/spiel/"]) {
  test(
    "Room entry accepts pasted invitations and validates before joining " +
      path,
    async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(path + "#spielen/raum/abc234");
      const code = page.getByLabel("Raumcode");
      const join = page.getByRole("button", {
        name: "Raum beitreten",
        exact: true,
      });
      await expect(code).toHaveValue("ABC234");
      await expect(join).toBeInViewport();
      await code.fill("https://example.test/spiel/#spielen/raum/bcx-982");
      await expect(code).toHaveValue("BCX982");
      await code.fill("bcx9823");
      await expect(join).toBeDisabled();
      await code.fill("BCX 982");
      await page.getByLabel("Dein Spielname").fill("!");
      await expect(
        page.getByText("Code vollständig. Prüfe deinen Spielnamen."),
      ).toBeVisible();
      await expect(join).toBeDisabled();
      await page.getByLabel("Dein Spielname").fill("");
      await expect(join).toBeEnabled();
      await page.getByText("Bild ändern").click();
      await page.getByRole("button", { name: "Bild 🦊" }).click();
      await expect(
        page.getByRole("button", { name: "Bild 🦊" }),
      ).toHaveAttribute("aria-pressed", "true");
    },
  );
}
