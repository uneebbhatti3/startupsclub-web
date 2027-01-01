import { expect, test } from "@playwright/test";

/**
 * The member dashboard (/dashboard, D46) on its fixture: today's standup is posted with 3 of 5
 * goals done.
 *
 * @packageDocumentation
 */

test.beforeEach(async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByText("3 of 5 completed", { exact: true })).toBeVisible();
});

test("shows the greeting and the four stat cards", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /^Good (morning|afternoon|evening), John$/,
  );
  const main = page.getByRole("main");
  for (const text of [
    "Current streak",
    "12 days",
    "Weekly score",
    "88 / 100",
    "Club rank",
    "#1 of 12",
    "9 confirmed",
  ]) {
    await expect(main.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "2 waiting for confirmation" })).toHaveAttribute(
    "href",
    "/ship-logs",
  );
});

test("ticking a goal updates the count and the activity row", async ({ page }) => {
  const row = page.getByRole("row", { name: /Daily standup/ });
  await expect(row).toContainText("3 of 5 goals completed");

  const goal = page.getByRole("checkbox", { name: "Write pricing page copy" });
  await goal.click();
  await expect(goal).toBeChecked();
  await expect(page.getByText("4 of 5 completed", { exact: true })).toBeVisible();
  await expect(row).toContainText("4 of 5 goals completed");

  await goal.click();
  await expect(goal).not.toBeChecked();
  await expect(row).toContainText("3 of 5 goals completed");
});

test("Edit standup leads to /standup, and posting is not offered twice", async ({ page }) => {
  await expect(page.getByRole("link", { name: "Edit standup" })).toHaveAttribute(
    "href",
    "/standup",
  );
  await expect(page.getByRole("link", { name: "Post today's standup" })).toHaveCount(0);
});

test.describe("at 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the page does not scroll sideways", async ({ page }) => {
    await expect(page.getByRole("table", { name: "Recent activity" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
