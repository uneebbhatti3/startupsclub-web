import { expect, test } from "@playwright/test";

/**
 * Calls to action on the marketing site: the header offers "Join waitlist" (D43), and every "Get started" button in the page content opens /signup (D38).
 * The waitlist page itself is covered by `waitlist.spec.ts`.
 *
 * @packageDocumentation
 */

test("the header offers Join waitlist instead of Log in and Sign up", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header").first();
  await expect(header.getByRole("link", { name: "Join waitlist" }).first()).toHaveAttribute(
    "href",
    "/waitlist",
  );
  await expect(header.getByRole("link", { name: "Log in" })).toHaveCount(0);
  await expect(header.getByRole("link", { name: "Sign up" })).toHaveCount(0);
});

for (const path of ["/", "/features", "/pricing"]) {
  test(`${path} has Get started buttons to /signup`, async ({ page }) => {
    await page.goto(path);
    const getStarted = page.locator("main").getByRole("link", { name: "Get started" });
    await expect(getStarted.first()).toHaveAttribute("href", "/signup");
  });
}

test("sitemap.xml lists /signup and /waitlist", async ({ request }) => {
  const body = await (await request.get("/sitemap.xml")).text();
  expect(body).toContain("/signup</loc>");
  expect(body).toContain("/waitlist</loc>");
});
