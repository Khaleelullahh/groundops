import { expect, test } from "@playwright/test";

test("health endpoint reports a reachable database", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ status: "ok", database: "ok" });
});

test("landing page renders", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("developer communities");
  await expect(page.getByRole("link", { name: "View on GitHub" })).toBeVisible();
});
