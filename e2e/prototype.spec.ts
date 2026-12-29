import { test, expect } from "@playwright/test";
import { createHash, randomUUID } from "node:crypto";
import { seal } from "../src/vault";
import { samples } from "../src/samples";

test("loads the deployed encrypted prototype, verifies the passphrase and preserves the local vault", async ({
  page,
}) => {
  const pass = randomUUID();
  const project = samples();
  project.cards.pop();
  const data = await seal(project, pass);
  const digest = createHash("sha256").update(data).digest("hex");
  await page.route("**/prototype.json", (route) =>
    route.fulfill({ json: { digest } }),
  );
  await page.route("**/prototype/" + digest + ".vault", (route) =>
    route.fulfill({ body: data }),
  );
  const localPass = randomUUID();
  await page.goto("/#studio");
  await page.evaluate(
    async (encrypted) => {
      await new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("ChessClueStudio", 1);
        open.onupgradeneeded = () => open.result.createObjectStore("vaults");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction("vaults", "readwrite");
          tx.objectStore("vaults").put(encrypted, "chessclue-v1");
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
      });
      localStorage.setItem("chessclue-v1", "indexeddb-v1");
    },
    await seal(samples(), localPass),
  );
  await page.reload();
  await expect(page.getByText("Unlock saved", { exact: true })).toBeVisible();
  const field = page.getByLabel("Prototype passphrase");
  await field.fill("wrong");
  await page.getByText("Unlock prototype", { exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Cannot unlock");
  await field.fill(pass);
  await field.press("Enter");
  await expect(page.locator("article")).toHaveCount(10);
  expect(await page.evaluate(() => localStorage.getItem("chessclue-v1"))).toBe(
    "indexeddb-v1",
  );
  await expect(field).toHaveCount(0);
  await page.getByLabel("Lock", { exact: true }).click();
  await expect(page.locator("article")).toHaveCount(0);
  await expect(field).toHaveValue("");
  await page.getByLabel("Local passphrase").fill(localPass);
  await page.getByText("Unlock saved", { exact: true }).click();
  await expect(page.locator("article")).toHaveCount(11);
});
test("rejects a stale or damaged download", async ({ page }) => {
  await page.route("**/prototype.json", (route) =>
    route.fulfill({ json: { digest: "0".repeat(64) } }),
  );
  await page.route("**/*.vault", (route) => route.fulfill({ body: "bad" }));
  await page.goto("/#studio");
  await expect(page.getByText(/Prototype unavailable/)).toBeVisible();
  await expect(page.locator("article")).toHaveCount(11);
});
test("cancelling prototype replacement preserves unsaved edits", async ({
  page,
}) => {
  const pass = randomUUID();
  const data = await seal(samples(), pass);
  const digest = createHash("sha256").update(data).digest("hex");
  await page.route("**/prototype.json", (route) =>
    route.fulfill({ json: { digest } }),
  );
  await page.route("**/prototype/" + digest + ".vault", (route) =>
    route.fulfill({ body: data }),
  );
  await page.goto("/#studio");
  await page.getByText("New card", { exact: true }).click();
  await page.locator(".management:not([open]) summary").click();
  await page.locator("nav").getByText("Workspace").click();
  const field = page.getByLabel("Prototype passphrase");
  await field.fill(pass);
  const dialog = page.waitForEvent("dialog");
  await field.press("Enter");
  await (await dialog).dismiss();
  await expect(
    page.getByText("Unsaved changes · Save in Workspace"),
  ).toBeVisible();
  await expect(field).toHaveValue("");
});

// Run against the explicitly released public demo, without any passphrase.
test.describe("public Studio startup", () => {
  const file = process.env.STUDIO_PUBLIC_DEMO;
  test.skip(
    !file,
    "Set STUDIO_PUBLIC_DEMO to the approved 209-card release asset",
  );
  const digest =
    "9f1df103a624b49ccb8c69d38655779a4971f75bf4ed6d588f18bfe6ad156fe0";
  test.beforeEach(async ({ page }) => {
    await page.route("**/prototype.json", (route) =>
      route.fulfill({ json: { digest } }),
    );
  });
  for (const route of ["suite", "design", "modern"]) {
    test("full public collection on " + route, async ({ page }) => {
      await page.addInitScript(() =>
        localStorage.setItem("chessclue-v1", "indexeddb-v1"),
      );
      let downloads = 0;
      await page.route("**/*.vault", (route) => {
        downloads++;
        return route.fulfill({ path: file! });
      });
      await page.goto("/#" + route);
      await expect.poll(() => downloads).toBe(1);
      if (route === "suite") {
        await expect(page.locator(".trail-go")).toBeVisible();
        await page.locator(".trail-go").click();
        await expect(page.locator(".lesson")).toBeVisible();
        await page.goto("/#design");
      }
      await expect(
        page.getByLabel("Preview card").locator("option"),
      ).toHaveCount(209, { timeout: 20000 });
      await expect(page).toHaveURL(
        new RegExp("#" + (route === "suite" ? "design" : route) + "$"),
      );
      await expect(page.locator('input[type="password"]')).toHaveCount(0);
      expect(downloads).toBe(1);
      expect(
        await page.evaluate(() => localStorage.getItem("chessclue-v1")),
      ).toBe("indexeddb-v1");
    });
  }
  test("opens automatically on reload and respects Lock", async ({ page }) => {
    await page.route("**/*.vault", (route) => route.fulfill({ path: file! }));
    await page.goto("/#studio");
    const cards = page.locator("article");
    await expect(cards).toHaveCount(209, { timeout: 20000 });
    await page.getByLabel("Lock", { exact: true }).click();
    await expect(page.getByText("Open public prototype")).toBeVisible();
    await expect(cards).toHaveCount(0);
    await page.reload();
    await expect(cards).toHaveCount(209, { timeout: 20000 });
  });
  test("public demo steps through all cards in design view", async ({
    page,
  }) => {
    await page.route("**/*.vault", (route) => route.fulfill({ path: file! }));
    await page.goto("/#studio");
    await expect(page.locator("article")).toHaveCount(209, { timeout: 20000 });
    await page.getByLabel("Content language").selectOption("de");
    await page.locator(".management summary").click();
    await page.locator(".management").getByText("Card design").click();
    const picker = page.getByLabel("Preview card");
    await expect(picker.locator("option")).toHaveCount(209);
    await expect(picker).toHaveValue("1");
    await page.getByText("Stile vergleichen").click();
    await page.getByRole("button", { name: "Rückseite", exact: true }).click();
    await page
      .getByRole("button", { name: "Vorderseite", exact: true })
      .click();
    await page.getByLabel("Next card").click();
    await expect(picker).toHaveValue("2");
    await picker.selectOption({ index: 208 });
    await page.getByLabel("Next card").click();
    await expect(picker).toHaveValue("1");
  });
  test("a delayed demo cannot replace a new card", async ({ page }) => {
    let resume!: () => void;
    const ready = new Promise<void>((resolve) => {
      resume = resolve;
    });
    await page.route("**/*.vault", async (route) => {
      await ready;
      await route.fulfill({ path: file! });
    });
    await page.goto("/#studio");
    await page.getByText("New card", { exact: true }).click();
    await page.locator(".management:not([open]) summary").click();
    await page.locator("nav").getByText("Workspace").click();
    resume();
    await expect(page.getByText("Open public prototype")).toBeVisible();
    await expect(
      page.getByText("Unsaved changes · Save in Workspace"),
    ).toBeVisible();
  });
});
test("next public release loads without an app update", async ({ page }) => {
  const demo = samples();
  demo.cards.pop();
  const key = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await crypto.subtle.importKey("raw", key, "AES-GCM", false, ["encrypt"]),
    new TextEncoder().encode(JSON.stringify(demo)),
  );
  const body = JSON.stringify({
    version: 1,
    iterations: 600000,
    salt: Buffer.alloc(16).toString("base64"),
    iv: Buffer.from(iv).toString("base64"),
    data: Buffer.from(data).toString("base64"),
  });
  const digest = createHash("sha256").update(body).digest("hex");
  await page.route("**/prototype.json", (route) =>
    route.fulfill({
      json: { digest, publicKey: Buffer.from(key).toString("base64") },
    }),
  );
  await page.route("**/*.vault", (route) => route.fulfill({ body }));
  await page.goto("/#design");
  await expect(page.getByLabel("Preview card").locator("option")).toHaveCount(
    10,
  );
  await expect(page.locator("input[type=password]")).toHaveCount(0);
});
test("failed collection shows retry across Studio tabs", async ({ page }) => {
  await page.route("**/prototype.json", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/#studio");
  await page.locator(".management summary").click();
  for (const tab of ["Decks", "Curriculum", "Review", "Print Studio"]) {
    await page
      .locator(".management")
      .getByRole("button", { name: tab, exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Retry prototype" }),
    ).toBeVisible();
  }
  await page.unroute("**/prototype.json");
  await page.getByRole("button", { name: "Retry prototype" }).click();
  await expect(page.getByText(/Prototype unavailable/)).toHaveCount(0);
});
