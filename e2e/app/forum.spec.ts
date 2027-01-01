import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * The Forum page (/forum) on fixtures: the live-chat channels and the Posts tab. Every test starts
 * with fresh dummy data, because changes are gone after a page load.
 *
 * @packageDocumentation
 */

const messages = (page: Page, channel: string) =>
  page.getByRole("region", { name: `Messages in #${channel}` });
const channelButton = (page: Page, name: RegExp) =>
  page.getByRole("list", { name: "Channels" }).getByRole("button", { name });
const messageBox = (page: Page, channel: string) =>
  page.getByRole("textbox", { name: `Message #${channel}` });
const posts = (page: Page) => page.getByRole("article");
const composer = (page: Page) => page.getByRole("form", { name: "New post" });
const postBox = (page: Page) => page.getByRole("textbox", { name: "Write a post" });
const publish = (page: Page) => page.getByRole("button", { name: "Publish post" });

async function openForum(page: Page) {
  await page.goto("/forum");
  await expect(messages(page, "general").getByText("Launching RentRoll")).toBeVisible();
}

async function openPosts(page: Page) {
  await page.goto("/forum?tab=posts");
  await expect(posts(page)).toHaveCount(3);
}

test("the open tab is in the URL, and typed text survives switching", async ({ page }) => {
  await openPosts(page);
  await expect(page.getByRole("tab", { name: "Posts" })).toHaveAttribute("aria-selected", "true");
  await postBox(page).fill("Half a post");

  await page.getByRole("tab", { name: "Forum" }).click();
  await expect(page).toHaveURL("/forum");
  await messageBox(page, "general").fill("Half a message");

  await page.getByRole("tab", { name: "Posts" }).click();
  await expect(page).toHaveURL("/forum?tab=posts");
  await expect(postBox(page)).toHaveValue("Half a post");
  await page.getByRole("tab", { name: "Forum" }).click();
  await expect(messageBox(page, "general")).toHaveValue("Half a message");
});

test("an unknown tab opens the Forum tab", async ({ page }) => {
  await page.goto("/forum?tab=unknown");
  await expect(page.getByRole("tab", { name: "Forum" })).toHaveAttribute("aria-selected", "true");
});

test("opening a channel shows its messages and clears the unread dot", async ({ page }) => {
  await openForum(page);
  await messageBox(page, "general").fill("Not sent yet");
  await expect(channelButton(page, /unread/)).toHaveCount(1);

  await channelButton(page, /ship-logs/).click();
  await expect(messages(page, "ship-logs").getByText("WhatsApp receipt sync v1.4")).toBeVisible();
  await expect(channelButton(page, /unread/)).toHaveCount(0);

  await channelButton(page, /general/).click();
  await expect(messageBox(page, "general")).toHaveValue("Not sent yet");
});

test("a #channel in a message opens it at the newest message", async ({ page }) => {
  await openForum(page);
  await messages(page, "general").getByRole("button", { name: "#payments-and-ops" }).click();
  await expect(messages(page, "payments-and-ops").getByText("As promised in")).toBeInViewport();
});

test("an empty channel invites the first message", async ({ page }) => {
  await openForum(page);
  await channelButton(page, /collaborators/).click();
  await expect(messages(page, "collaborators")).toContainText("Be the first to write one.");
});

test("a sent message is added at the bottom, and an empty one cannot be sent", async ({ page }) => {
  await openForum(page);
  const box = messageBox(page, "general");
  const send = page.getByRole("button", { name: "Send", exact: true });
  await expect(send).toBeDisabled();
  await box.fill("   ");
  await box.press("Enter");
  await expect(send).toBeDisabled();

  await box.fill("Hello <b>everyone</b>, try `npm run dev`");
  await box.press("Enter");
  const last = messages(page, "general").getByRole("listitem").last();
  await expect(last).toContainText("John Doe");
  await expect(last).toContainText("Hello <b>everyone</b>, try npm run dev");
  await expect(last.locator("code")).toHaveText("npm run dev");
  await expect(last).toBeInViewport();
  await expect(box).toHaveValue("");
});

test("a message can carry a ship log, which can be removed first", async ({ page }) => {
  await openForum(page);
  await page.getByRole("button", { name: "Attach ship log" }).click();
  await page.getByRole("menuitem", { name: /currency toggle/ }).click();
  await expect(messageBox(page, "general")).toBeFocused();
  await page.getByRole("button", { name: /^Remove ship log/ }).click();
  await expect(page.getByText("Added a currency toggle to invoices")).toHaveCount(0);

  await page.getByRole("button", { name: "Attach ship log" }).click();
  await page.getByRole("menuitem", { name: /tax-rate/ }).click();
  await messageBox(page, "general").fill("This one is live");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  const last = messages(page, "general").getByRole("listitem").last();
  await expect(last).toContainText("This one is live");
  await expect(last).toContainText("Deployed the tax-rate calculator");
});

test("reacting changes the count, and doing it again changes it back", async ({ page }) => {
  await openForum(page);
  const rocket = messages(page, "general")
    .getByRole("button", { name: /^Rocket/ })
    .first();
  await expect(rocket).toHaveAccessibleName("Rocket, 4 reactions");
  await rocket.click();
  await expect(rocket).toHaveAccessibleName("Rocket, 5 reactions");
  await expect(rocket).toHaveAttribute("aria-pressed", "true");
  await rocket.click();
  await expect(rocket).toHaveAccessibleName("Rocket, 4 reactions");
  await expect(rocket).toHaveAttribute("aria-pressed", "false");
});

test("replies open under the message, and a new one is added", async ({ page }) => {
  await openForum(page);
  await page.getByRole("button", { name: /^3 replies · Last reply/ }).click();
  const replies = page.getByRole("list", { name: "Replies" }).getByRole("listitem");
  await expect(replies).toHaveCount(3);
  const box = page.getByRole("textbox", { name: "Reply to Bilal Raza" });
  await box.fill("Thank you!");
  await box.press("Enter");
  await expect(replies).toHaveCount(4);
  await expect(replies.last()).toContainText("Thank you!");
  await expect(
    page.getByRole("button", { name: /^4 replies · Last reply just now/ }),
  ).toBeVisible();
});

test("publishing with a ship log adds the post at the top", async ({ page }) => {
  await openPosts(page);
  await expect(postBox(page)).toHaveValue("");
  await expect(publish(page)).toBeDisabled();
  await postBox(page).fill("Taxes are finally automatic.");
  await composer(page).getByRole("button", { name: "Attach ship log" }).click();
  await page.getByRole("menuitem", { name: /tax-rate/ }).click();
  await expect(composer(page)).toContainText("Linked ship log: Deployed the tax-rate calculator");
  await publish(page).click();

  await expect(posts(page)).toHaveCount(4);
  const first = posts(page).first();
  await expect(first).toHaveAccessibleName("Post by John Doe");
  await expect(first).toContainText("Taxes are finally automatic.");
  await expect(first).toContainText("Ship log: Deployed the tax-rate calculator");
  await expect(first).toContainText("Cross-posted to LinkedIn");
  await expect(postBox(page)).toHaveValue("");
  await expect(composer(page).getByText("Linked ship log")).toHaveCount(0);
});

test("publishing only to LinkedIn leaves the feed as it is", async ({ page }) => {
  await openPosts(page);
  const startupsClub = composer(page).getByRole("button", { name: "StartupsClub · Now" });
  const linkedIn = composer(page).getByRole("button", { name: "LinkedIn · Now" });
  await startupsClub.click();
  await linkedIn.click();
  // The last one stays selected.
  await expect(linkedIn).toHaveAttribute("aria-pressed", "true");
  await expect(composer(page)).toContainText("Choose at least one");

  await postBox(page).fill("Only for LinkedIn");
  await publish(page).click();
  await expect(composer(page)).toContainText("Published to LinkedIn");
  await expect(postBox(page)).toHaveValue("");
  await expect(posts(page)).toHaveCount(3);
});

test("liking a post and adding a comment change the counts", async ({ page }) => {
  await openPosts(page);
  const post = posts(page).first();
  const like = post.getByRole("button", { name: /^Like/ });
  await expect(like).toHaveAccessibleName("Like, 18 likes");
  await like.click();
  await expect(like).toHaveAccessibleName("Like, 19 likes");
  await like.click();
  await expect(like).toHaveAccessibleName("Like, 18 likes");

  await post.getByRole("button", { name: "5 comments" }).click();
  const comments = post.getByRole("list", { name: "Comments" }).getByRole("listitem");
  await expect(comments).toHaveCount(5);
  const box = post.getByRole("textbox", { name: "Add a comment" });
  await box.fill("Well deserved!");
  await box.press("Enter");
  await expect(comments).toHaveCount(6);
  await expect(comments.last()).toContainText("Well deserved!");
  await expect(post.getByRole("button", { name: "6 comments" })).toBeVisible();
});

test.describe("at 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  const overflow = (page: Page) =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

  test("neither tab scrolls sideways, and a select changes the channel", async ({ page }) => {
    await openForum(page);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.getByRole("combobox", { name: "Channel" }).click();
    await page.getByRole("option", { name: /payments-and-ops/ }).click();
    await expect(messages(page, "payments-and-ops").getByText("As promised in")).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);

    await openPosts(page);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});
