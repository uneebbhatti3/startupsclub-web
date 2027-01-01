import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * The Ship logs page (/ship-logs) on fixtures: connecting GitHub, then confirming, editing and dismissing GitHub
 * suggestions. Every test starts without GitHub and
 * connects it first, which shows 2 suggestions and 9 ship logs.
 *
 * @packageDocumentation
 */

const first = "Shipped invoice PDF export and a payment webhook fix";
const second = "Fixed the email verification redirect loop";

const suggestions = (page: Page) =>
  page.getByRole("region", { name: "Waiting for confirmation" }).getByRole("listitem");

const connectButton = (page: Page) => page.getByRole("button", { name: "Connect GitHub" });

/** Table rows without the header. */
const logRows = (page: Page) =>
  page.getByRole("table", { name: "Confirmed ship logs" }).locator("tbody").getByRole("row");

test.beforeEach(async ({ page }) => {
  await page.goto("/ship-logs");
  await expect(connectButton(page)).toBeVisible();
  // Without GitHub there is only the card.
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(1);
  await expect(page.getByRole("table")).toHaveCount(0);
  await connectButton(page).click();
  await expect(suggestions(page)).toHaveCount(2);
  await expect(logRows(page)).toHaveCount(9);
});

test("connecting GitHub replaces the card with the full page", async ({ page }) => {
  await expect(connectButton(page)).toHaveCount(0);
  await expect(page.getByText("Connect GitHub to start your ship log")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Ship logs" })).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("GitHub connected as @johndoe");
});

test("shows the connected account, the suggestions and the ship logs", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1, name: "Ship logs" })).toBeVisible();
  await expect(page.getByText("@johndoe connected")).toBeVisible();
  await expect(page.getByText("2 pending", { exact: true })).toBeVisible();
  await expect(suggestions(page).first()).toContainText("Today · 3 commits");
  await expect(suggestions(page).last()).toContainText("Yesterday · 2 commits");
  // Ship logs come only from GitHub.
  await expect(page.getByRole("button", { name: /add/i })).toHaveCount(0);
});

test("confirming moves a suggestion to the top of the table", async ({ page }) => {
  await suggestions(page).first().getByRole("button", { name: "Confirm" }).click();

  await expect(suggestions(page)).toHaveCount(1);
  await expect(page.getByText("1 pending", { exact: true })).toBeVisible();
  await expect(logRows(page)).toHaveCount(10);
  await expect(logRows(page).first()).toContainText(first);
  await expect(logRows(page).first()).toContainText("GitHub");
  await expect(page.getByRole("status")).toHaveText(`Confirmed: ${first}`);
  // Focus moves to the card that is left.
  await expect(suggestions(page).getByRole("button", { name: "Confirm" })).toBeFocused();
});

test("editing then confirming records the new text", async ({ page }) => {
  const card = suggestions(page).first();
  await card.getByRole("button", { name: "Edit" }).click();
  const field = card.getByRole("textbox", { name: "What did you ship?" });
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(first);

  await field.fill("  ");
  await card.getByRole("button", { name: "Save and confirm" }).click();
  await expect(card.getByText("Enter what you shipped.")).toBeVisible();
  await expect(logRows(page)).toHaveCount(9);

  await field.fill("Shipped PDF invoices");
  await card.getByRole("button", { name: "Save and confirm" }).click();
  await expect(suggestions(page)).toHaveCount(1);
  await expect(logRows(page).first()).toContainText("Shipped PDF invoices");
  await expect(page.getByText(first)).toHaveCount(0);
});

test("cancelling an edit keeps the suggestion as it was", async ({ page }) => {
  const card = suggestions(page).first();
  await card.getByRole("button", { name: "Edit" }).click();
  await card.getByRole("textbox", { name: "What did you ship?" }).fill("Something else");
  await card.getByRole("button", { name: "Cancel" }).click();

  await expect(card.getByRole("heading", { name: first })).toBeVisible();
  await expect(card.getByRole("button", { name: "Edit" })).toBeFocused();
  await expect(suggestions(page)).toHaveCount(2);
});

test("dismissing removes suggestions without recording them", async ({ page }) => {
  await suggestions(page).last().getByRole("button", { name: "Dismiss" }).click();
  await expect(suggestions(page)).toHaveCount(1);
  await expect(page.getByText(second, { exact: true })).toHaveCount(0);

  await suggestions(page).first().getByRole("button", { name: "Dismiss" }).click();
  await expect(page.getByText("Nothing is waiting for your confirmation.")).toBeVisible();
  await expect(page.getByText(/\d+ pending/)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Waiting for confirmation" })).toBeFocused();
  await expect(logRows(page)).toHaveCount(9);
});

test.describe("at 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the page does not scroll sideways", async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
