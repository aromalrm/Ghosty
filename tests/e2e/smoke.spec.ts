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
  for (const path of ["/onboarding/posts", "/drafts", "/calendar", "/results", "/brain", "/accounts", "/chat/00000000-0000-4000-8000-000000000001"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/sign-in$/);
  }
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("sign-in form explains an invalid email without calling Supabase", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel("Password").fill("whatever");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Enter a valid email address." })).toBeVisible();
});

test("chat API refuses requests without a session", async ({ request }) => {
  const response = await request.post("/api/chat", { data: { id: "00000000-0000-4000-8000-000000000001", message: {} } });
  expect([401, 307]).toContain(response.status());
});

test("job routes refuse calls without the schedule's secret", async ({ request }) => {
  expect((await request.get("/api/jobs/publish")).status()).toBe(401);
  expect((await request.get("/api/jobs/metrics")).status()).toBe(401);
});

test("connecting an account needs a signed-in user", async ({ page }) => {
  await page.goto("/api/connect/x");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("privacy and terms are public and linked from the site", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
  await page.goto("/terms");
  await expect(page.getByRole("heading", { level: 1, name: "Terms" })).toBeVisible();
});

test("an unknown address shows the not-found page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Nothing here" })).toBeVisible();
});

test("sign-in and sign-up offer a guest button while testing", async ({ page }) => {
  for (const path of ["/sign-in", "/sign-up"]) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Try Ghosty as a guest" })).toBeVisible();
  }
});

test("sign-up shows its step and can reveal the password", async ({ page }) => {
  await page.goto("/sign-up");
  await expect(page.getByRole("progressbar", { name: "Sign-up progress" })).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByText("At least 8 characters.")).toBeVisible();
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("secret123");
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide" }).click();
  await expect(password).toHaveAttribute("type", "password");
});
