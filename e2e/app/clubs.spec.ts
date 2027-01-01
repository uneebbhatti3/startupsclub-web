import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * The Clubs pages on fixtures: the list with the leaderboard (/clubs), and the page for the
 * member's own club (/clubs/[clubId]). In the fixtures the member is in a club and joining is
 * closed, so sending a join request cannot be tested here.
 *
 * @packageDocumentation
 */

const myClub = "Lahore Builders";
const clubUrl = "/clubs/club-1";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

const clubCards = (page: Page) => page.getByRole("list", { name: "Clubs" }).getByRole("listitem");

const leaderboard = (page: Page) => page.getByRole("table", { name: "Club leaderboard" });

const members = (page: Page) => page.getByRole("table", { name: "Members" });

test("my club comes first and opens its page, and the back link returns", async ({ page }) => {
  await page.goto("/clubs");
  await expect(heading(page, "Season 4 clubs")).toBeVisible();
  await expect(page.getByText(`Your club: ${myClub}`)).toBeVisible();
  await expect(clubCards(page)).toHaveCount(6);

  const first = clubCards(page).first();
  await expect(first.getByRole("heading", { name: myClub })).toBeVisible();
  await first.getByRole("link", { name: "View club" }).click();
  await expect(page).toHaveURL(clubUrl);
  await expect(heading(page, myClub)).toBeVisible();

  await page.getByRole("link", { name: "Back to clubs" }).click();
  await expect(page).toHaveURL("/clubs");
  await expect(heading(page, "Season 4 clubs")).toBeVisible();
});

test("other clubs cannot be joined, and the page says why", async ({ page }) => {
  await page.goto("/clubs");
  await expect(
    page.getByText(
      "You can join one club per season. Requests open for three days when Season 5 starts.",
    ),
  ).toBeVisible();

  const requests = page.getByRole("button", { name: "Request to join" });
  await expect(requests).toHaveCount(4);
  for (const request of await requests.all()) {
    await expect(request).toBeDisabled();
  }
  await expect(page.getByRole("button", { name: "Full: Chai and Code" })).toBeDisabled();
  await expect(page.getByRole("link", { name: "View club" })).toHaveCount(1);
});

test("the leaderboard marks my club and links only to it", async ({ page }) => {
  await page.goto("/clubs");
  // The header row, then six clubs.
  await expect(leaderboard(page).getByRole("row")).toHaveCount(7);

  const mine = leaderboard(page).getByRole("row").filter({ hasText: "Your club" });
  await expect(mine).toHaveCount(1);
  await expect(mine.getByRole("cell")).toHaveText(["#1", `${myClub}Your club`, "18 / 20", "86.4"]);

  await expect(leaderboard(page).getByRole("link")).toHaveCount(1);
  await leaderboard(page).getByRole("link", { name: myClub }).click();
  await expect(page).toHaveURL(clubUrl);
});

test("the club page shows the score, the season and every member", async ({ page }) => {
  await page.goto(clubUrl);
  await expect(heading(page, myClub)).toBeVisible();
  await expect(page.getByText("Rank #1")).toBeVisible();
  await expect(page.getByText("18 / 20 members")).toBeVisible();

  await expect(page.getByText("86.4", { exact: true })).toBeVisible();
  for (const part of ["36/40", "21/25", "17/20", "8/10", "4.4/5"]) {
    await expect(page.getByText(part, { exact: true })).toBeVisible();
  }

  await expect(page.getByText("Week 4 of 6 (64%)")).toBeVisible();
  await expect(page.getByText("15 days remaining")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Season 4 progress" })).toHaveAttribute(
    "aria-valuenow",
    "64",
  );

  const rows = members(page).locator("tbody").getByRole("row");
  await expect(rows).toHaveCount(18);
  await expect(rows.first()).toContainText("Bilal RazaLeader");
  const me = rows.filter({ hasText: "John Doe" });
  await expect(me.getByText("You", { exact: true })).toBeVisible();
  await expect(me.getByRole("cell").last()).toHaveText("88");
});

test("the check-in count matches the members table", async ({ page }) => {
  await page.goto(clubUrl);
  await expect(members(page)).toBeVisible();
  const posted = await members(page).getByText("Posted", { exact: true }).count();
  const total = await members(page).locator("tbody").getByRole("row").count();
  expect(posted).toBe(14);
  await expect(page.getByText("Today's check-ins:")).toContainText(`${posted} of ${total}`);
});

// The second is a real club, but not the member's own.
for (const id of ["unknown", "club-2"]) {
  test(`/clubs/${id} says the club is not found and links to the list`, async ({ page }) => {
    await page.goto(`/clubs/${id}`);
    await expect(heading(page, "Club not found")).toBeVisible();
    await page.getByRole("link", { name: "Go to clubs" }).click();
    await expect(page).toHaveURL("/clubs");
  });
}

test.describe("at 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const { url, table } of [
    { url: "/clubs", table: leaderboard },
    { url: clubUrl, table: members },
  ]) {
    test(`${url} does not scroll sideways`, async ({ page }) => {
      await page.goto(url);
      await expect(table(page)).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
