import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * The page for one ship log (/ship-logs/[id]) on fixtures: opening it from the list and by URL,
 * editing its text, a ship log that was just confirmed, and an unknown id.
 *
 * @packageDocumentation
 */

const title = "Deployed the tax-rate calculator";
const url = "/ship-logs/ship-log-2";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

const commits = (page: Page) => page.getByRole("link", { name: /^Commit .* on GitHub/ });

async function openList(page: Page) {
  await page.goto("/ship-logs");
  await page.getByRole("button", { name: "Connect GitHub" }).click();
  await expect(page.getByRole("table", { name: "Confirmed ship logs" })).toBeVisible();
}

test("opens from the table and goes back", async ({ page }) => {
  await openList(page);
  await page.getByRole("link", { name: title }).click();

  await expect(page).toHaveURL(url);
  await expect(heading(page, title)).toBeVisible();
  await expect(page.getByText("3 commits grouped into this ship log")).toBeVisible();
  await expect(commits(page)).toHaveCount(3);

  await page.getByRole("link", { name: "Back to ship logs" }).click();
  // GitHub is still connected.
  await expect(page.getByRole("link", { name: title })).toBeVisible();
});

test("opens by URL, with its links and side cards", async ({ page }) => {
  await page.goto(url);
  await expect(heading(page, title)).toBeVisible();
  await expect(page.getByText("+5 pts")).toBeVisible();
  await expect(page.getByText("Visible to Lahore Builders (18 members)")).toBeVisible();

  const github = page.getByRole("link", { name: "View on GitHub (opens in a new tab)" });
  await expect(github).toHaveAttribute("target", "_blank");
  await expect(github).toHaveAttribute("rel", "noopener noreferrer");
  await expect(commits(page).first()).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByRole("link", { name: "View standup" })).toHaveAttribute(
    "href",
    "/standup/history",
  );
  await expect(page.getByRole("link", { name: "Create post from ship log" })).toHaveAttribute(
    "href",
    "/composer",
  );
});

test("editing changes the page and the list", async ({ page }) => {
  await page.goto(url);
  const edit = page.getByRole("button", { name: "Edit summary" });
  const titleField = page.getByRole("textbox", { name: "Title" });
  await edit.click();
  await expect(titleField).toBeFocused();
  await expect(titleField).toHaveValue(title);

  await titleField.fill("  ");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Enter a title.")).toBeVisible();
  await expect(titleField).toBeFocused();

  await titleField.fill("Released tax rates");
  await page.getByRole("textbox", { name: "Description" }).fill("For every invoice.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(heading(page, "Released tax rates")).toBeVisible();
  await expect(page.getByText("For every invoice.")).toBeVisible();
  await expect(edit).toBeFocused();

  await page.getByRole("link", { name: "Back to ship logs" }).click();
  await page.getByRole("button", { name: "Connect GitHub" }).click();
  await expect(page.getByRole("link", { name: "Released tax rates" })).toBeVisible();
  await expect(page.getByRole("link", { name: title })).toHaveCount(0);
});

test("cancelling an edit keeps the text", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Edit summary" }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("Something else");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(heading(page, title)).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit summary" })).toBeFocused();
});

test("a ship log that was just confirmed opens with its commits", async ({ page }) => {
  const summary = "Shipped invoice PDF export and a payment webhook fix";
  await openList(page);
  await page.getByRole("button", { name: "Confirm" }).first().click();
  await page.getByRole("table").getByRole("link", { name: summary }).click();

  await expect(heading(page, summary)).toBeVisible();
  await expect(commits(page)).toHaveCount(3);
  // It has no score or standup yet.
  await expect(page.getByText("Score impact")).toHaveCount(0);
  await expect(page.getByText("Linked standup")).toHaveCount(0);
});

test("an unknown id says so and links to the list", async ({ page }) => {
  await page.goto("/ship-logs/unknown");
  await expect(heading(page, "Ship log not found")).toBeVisible();
  await page.getByRole("link", { name: "Go to ship logs" }).click();
  await expect(page).toHaveURL("/ship-logs");
});

test.describe("at 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  // The first has every card; the second has the longest text.
  for (const id of ["ship-log-2", "ship-log-13"]) {
    test(`${id} does not scroll sideways`, async ({ page }) => {
      await page.goto(`/ship-logs/${id}`);
      await expect(page.getByText("Linked GitHub commits")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
