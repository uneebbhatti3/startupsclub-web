import { expect, test } from "@playwright/test";

/**
 * The static log-in and sign-up screens (D45): any input leads into the app, no request goes to
 * an auth backend, and nothing typed ends up in the URL.
 *
 * @packageDocumentation
 */

for (const { path, button, fields, target } of [
  {
    path: "/login",
    button: "Log in",
    fields: { Email: "a@b.co", Password: "x" },
    target: "/dashboard",
  },
  {
    path: "/signup",
    button: "Create account",
    fields: { Name: "Ada", Email: "a@b.co", Password: "x" },
    target: "/onboarding",
  },
]) {
  test(`${path} accepts any input and opens ${target}`, async ({ page, baseURL }) => {
    const authRequests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/auth")) authRequests.push(request.url());
    });

    await page.goto(path);
    for (const [label, value] of Object.entries(fields)) {
      await page.getByLabel(label, { exact: true }).fill(value);
    }
    await page.getByRole("button", { name: button }).click();

    await expect(page).toHaveURL(`${baseURL}${target}`);
    await expect(page.getByText("johndoe@example.com").first()).toBeVisible();
    expect(authRequests).toEqual([]);
  });

  test(`${path} GitHub button opens ${target}`, async ({ page, baseURL }) => {
    await page.goto(path);
    await page.getByText("Continue with GitHub").click();
    await expect(page).toHaveURL(`${baseURL}${target}`);
  });
}

test("Log out opens /login", async ({ page, baseURL }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: /John Doe/ }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await expect(page).toHaveURL(`${baseURL}/login`);
});
