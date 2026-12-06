import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const MAILPIT_URL = process.env.MAILPIT_URL ?? "http://localhost:8025";
const run = Date.now().toString(36);
const password = "correct-horse-battery";

async function emailLink(request: APIRequestContext, to: string, path: string): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(
      async () => {
        const search = await request.get(`${MAILPIT_URL}/api/v1/search`, {
          params: { query: `to:"${to}"` },
        });
        const { messages } = (await search.json()) as { messages: { ID: string }[] };
        for (const { ID } of messages) {
          const message = (await (await request.get(`${MAILPIT_URL}/api/v1/message/${ID}`)).json()) as {
            Text: string;
          };
          link = message.Text.match(/https?:\/\/\S+/g)?.find((url) => url.includes(path));
          if (link) return true;
        }
        return false;
      },
      { timeout: 15_000 },
    )
    .toBe(true);
  return link!;
}

async function signUpAndVerify(page: Page, name: string, email: string) {
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Check your email")).toBeVisible();
  await page.goto(await emailLink(page.request, email, "/api/auth/verify-email"));
}

test("protected pages redirect to sign in", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fdashboard/);
});

test("owner onboards, invites a member, and the member is confined to their access", async ({
  page,
  browser,
}) => {
  const ownerEmail = `owner-${run}@example.test`;
  const guestEmail = `guest-${run}@example.test`;
  const slug = `acme-${run}`;

  await page.goto("/sign-up");
  await signUpAndVerify(page, "Olivia Owner", ownerEmail);
  await expect(page).toHaveURL(/\/onboarding$/);

  await page.getByLabel("Organization name").fill(`Acme ${run}`);
  await expect(page.getByLabel("URL")).toHaveValue(slug);
  await page.getByRole("button", { name: "Create organization" }).click();
  await expect(page).toHaveURL(new RegExp(`/o/${slug}$`));

  await page.goto(`/o/${slug}/members`);
  await page.getByLabel("Email").fill(guestEmail);
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(page.getByRole("cell", { name: guestEmail })).toBeVisible();

  const guestContext = await browser.newContext();
  const guest = await guestContext.newPage();
  await guest.goto(await emailLink(page.request, guestEmail, "/invite/"));
  await expect(guest.getByText(`Join Acme ${run}`)).toBeVisible();
  await guest.getByRole("link", { name: "Create an account" }).click();
  await signUpAndVerify(guest, "Gabe Guest", guestEmail);
  await expect(guest).toHaveURL(/\/invite\//);
  await guest.getByRole("button", { name: "Accept invitation" }).click();
  await expect(guest).toHaveURL(new RegExp(`/o/${slug}$`));

  await guest.goto(`/o/${slug}/members`);
  await expect(guest.getByRole("heading", { name: "Access denied" })).toBeVisible();
  await guest.goto(`/o/${slug}/settings`);
  await expect(guest.getByText("Only administrators can change these settings.")).toBeVisible();
  await expect(guest.getByLabel("Organization name")).toBeDisabled();

  // The guest starts a second organization; the owner must not be able to see it.
  await guest.goto("/onboarding");
  await guest.getByLabel("Organization name").fill(`Guest Org ${run}`);
  await guest.getByRole("button", { name: "Create organization" }).click();
  await expect(guest).toHaveURL(new RegExp(`/o/guest-org-${run}$`));

  await guest.goto(`/o/${slug}/settings`);
  await guest.getByRole("button", { name: "Leave organization" }).click();
  await expect(guest).toHaveURL(new RegExp(`/o/guest-org-${run}$`));
  await guest.goto(`/o/${slug}`);
  await expect(guest.getByRole("heading", { name: "Not found" })).toBeVisible();
  await guestContext.close();

  for (const path of ["", "/members", "/settings", "/audit"]) {
    await page.goto(`/o/guest-org-${run}${path}`);
    await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
  }

  await page.goto(`/o/${slug}/audit`);
  await expect(page.getByText("invitation.accepted")).toBeVisible();
  await expect(page.getByText("member.left")).toBeVisible();
});

test("a user can reset a forgotten password", async ({ page, browser }) => {
  const email = `reset-${run}@example.test`;
  await page.goto("/sign-up");
  await signUpAndVerify(page, "Riley Reset", email);
  await expect(page).toHaveURL(/\/onboarding$/);

  const context = await browser.newContext();
  const visitor = await context.newPage();
  await visitor.goto("/forgot-password");
  await visitor.getByLabel("Email").fill(email);
  await visitor.getByRole("button", { name: "Send reset link" }).click();
  await expect(visitor.getByText("we've sent a reset link")).toBeVisible();

  await visitor.goto(await emailLink(visitor.request, email, "/api/auth/reset-password/"));
  await expect(visitor).toHaveURL(/\/reset-password\?token=/);
  await visitor.getByLabel("New password").fill("a-brand-new-password");
  await visitor.getByRole("button", { name: "Update password" }).click();

  await visitor.goto("/sign-in");
  await visitor.getByLabel("Email").fill(email);
  await visitor.getByLabel("Password").fill(password);
  await visitor.getByRole("button", { name: "Sign in" }).click();
  await expect(visitor.getByRole("alert")).toBeVisible();
  await visitor.getByLabel("Password").fill("a-brand-new-password");
  await visitor.getByRole("button", { name: "Sign in" }).click();
  await expect(visitor).toHaveURL(/\/onboarding$/);
  await context.close();

  // Resetting the password revokes existing sessions.
  await page.reload();
  await expect(page).toHaveURL(/\/sign-in/);
});

test("an expired session keeps the requested page for after sign-in", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "groundops.session_token", value: "expired", url: baseURL! }]);
  await page.goto(`/o/acme-${run}/members?tab=invites`);
  await expect(page).toHaveURL(`/sign-in?next=${encodeURIComponent(`/o/acme-${run}/members?tab=invites`)}`);
});
