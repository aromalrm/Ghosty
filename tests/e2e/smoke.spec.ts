import { expect, test } from "@playwright/test";

test("landing page leads to the Hello screen and on to sign-up", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Your stories, written in your voice." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/sign-in");

  await page.getByRole("link", { name: "Say hello" }).first().click();
  await expect(page).toHaveURL(/\/hello$/);
  await expect(page.getByRole("heading", { name: "Hello, I'm your head of content." })).toBeVisible();

  await page.getByRole("link", { name: "Say hello" }).click();
  await expect(page).toHaveURL(/\/sign-up$/);
});

test("signed-out visitors are sent from /chat to sign-in", async ({ page }) => {
  await page.goto("/chat");
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.goto("/onboarding/posts");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("sign-in form explains an invalid email without calling Supabase", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel("Password").fill("whatever");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Enter a valid email address." })).toBeVisible();
});
