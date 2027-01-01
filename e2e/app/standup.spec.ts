import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * The Standups page (/standup) on fixtures: posting today's standup, ticking, bringing over
 * yesterday's goals, and editing. Every test starts with today not posted.
 *
 * @packageDocumentation
 */

const goal = (page: Page, number: number) =>
  page.getByRole("textbox", { name: `Goal ${number}`, exact: true });

const tick = (page: Page, number: number) =>
  page.getByRole("checkbox", { name: `Goal ${number} done`, exact: true });

/** The first row of "Last 7 days". */
const todayRow = (page: Page) =>
  page
    .getByRole("listitem")
    .filter({ has: page.locator("time") })
    .first();

const addGoal = (page: Page) => page.getByRole("button", { name: "Add goal", exact: true });

const saveButton = (page: Page) => page.getByRole("button", { name: "Save standup" });

async function postStandup(page: Page, goals: string[]) {
  for (const [index, text] of goals.entries()) {
    if (index > 0) {
      await addGoal(page).click();
    }
    await goal(page, index + 1).fill(text);
  }
  await page.getByRole("button", { name: "Post standup" }).click();
  await expect(saveButton(page)).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/standup");
  await expect(todayRow(page)).toBeVisible();
  await expect(goal(page, 1)).toBeVisible();
});

test("opens with today not posted and seven days listed", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1, name: "Standups" })).toBeVisible();
  await expect(page.locator("time")).toHaveCount(7);
  await expect(todayRow(page)).toContainText("No standup yet");
  await expect(todayRow(page)).toContainText("Not posted");
  await expect(page.getByText("5 / 7 posted")).toBeVisible();
  await expect(page.getByText("No standup submitted")).toHaveCount(1);
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.getByText("Visible to Night Shift Builders (14 members)")).toBeVisible();
});

test("posting without a goal shows an error", async ({ page }) => {
  await goal(page, 1).fill("   ");
  await page.getByRole("button", { name: "Post standup" }).click();
  await expect(page.getByText("Add at least one goal.")).toBeVisible();
  await expect(goal(page, 1)).toBeFocused();
  await expect(todayRow(page)).toContainText("Not posted");
});

test("posting updates today's row, and ticking updates it again", async ({ page }) => {
  await postStandup(page, ["Ship the page", "Write tests"]);

  await expect(todayRow(page)).toContainText("0 of 2 goals done");
  await expect(todayRow(page).getByText("Posted", { exact: true })).toBeVisible();
  await expect(page.getByText("6 / 7 posted")).toBeVisible();
  await expect(page.getByText(/^Posted · /)).toBeVisible();
  await expect(saveButton(page)).toBeDisabled();

  await tick(page, 1).click();
  await expect(tick(page, 1)).toBeChecked();
  await expect(todayRow(page)).toContainText("1 of 2 goals done");
});

test("ticking keeps text that is not saved yet", async ({ page }) => {
  await postStandup(page, ["Ship the page"]);
  await page.getByLabel("Blockers (optional)").fill("Waiting for DNS");
  await tick(page, 1).click();
  await expect(todayRow(page)).toContainText("1 of 1 goal done");
  await expect(page.getByLabel("Blockers (optional)")).toHaveValue("Waiting for DNS");

  await saveButton(page).click();
  await expect(saveButton(page)).toBeDisabled();
  await expect(tick(page, 1)).toBeChecked();
});

test("an unfinished goal from yesterday can be brought over", async ({ page }) => {
  const text = "Record a two-minute product demo";
  const offer = page.getByRole("button", { name: `Add "${text}" to today` });

  await offer.click();
  await expect(goal(page, 1)).toHaveValue(text);
  await expect(goal(page, 2)).toHaveCount(0);
  await expect(offer).toHaveCount(0);

  // Removing it offers it again.
  await addGoal(page).click();
  await page.getByRole("button", { name: "Remove goal 1" }).click();
  await expect(offer).toBeVisible();

  await offer.click();
  await page.getByRole("button", { name: "Post standup" }).click();
  await expect(todayRow(page)).toContainText("0 of 1 goal done");
  await expect(page.getByText("Unfinished from yesterday")).toHaveCount(0);
});

test("goals can be edited, added and removed after posting", async ({ page }) => {
  await postStandup(page, ["First", "Second", "Third"]);

  await goal(page, 1).fill("First, edited");
  await page.getByRole("button", { name: "Remove goal 2" }).click();
  await addGoal(page).click();
  await goal(page, 3).fill("Fourth");
  await expect(page.getByRole("checkbox", { name: "Goal 3 done (save it first)" })).toBeDisabled();

  await saveButton(page).click();
  await expect(tick(page, 3)).toBeEnabled();
  await expect(goal(page, 1)).toHaveValue("First, edited");
  await expect(goal(page, 2)).toHaveValue("Third");
  await expect(goal(page, 3)).toHaveValue("Fourth");
  await expect(todayRow(page)).toContainText("0 of 3 goals done");
});

test("clearing a saved goal removes it, but one goal must remain", async ({ page }) => {
  await postStandup(page, ["First", "Second"]);

  await goal(page, 2).fill("");
  await saveButton(page).click();
  await expect(goal(page, 2)).toHaveCount(0);
  await expect(todayRow(page)).toContainText("0 of 1 goal done");

  await goal(page, 1).fill("");
  await saveButton(page).click();
  await expect(page.getByText("Add at least one goal.")).toBeVisible();
  await expect(todayRow(page)).toContainText("0 of 1 goal done");
});

test("no more than five goals can be added", async ({ page }) => {
  for (let number = 1; number <= 5; number += 1) {
    await goal(page, number).fill(`Goal text ${number}`);
    if (number < 5) {
      await addGoal(page).click();
    }
  }
  await expect(addGoal(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Add ".*" to today$/ }).first()).toBeDisabled();
});
