import { openComponentFixture } from "./component-fixture";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await openComponentFixture(page, "auth-form");
});

test("login preserves password bytes and remember-me, then clears all passwords", async ({ page }) => {
  await page.route("**/api/auth/login", async route => {
    expect(route.request().postDataJSON()).toEqual({ email: "host@example.test", password: " password ", rememberMe: false });
    await route.fulfill({ json: { id: "host-1", name: "Island Host" } });
  });
  await page.getByLabel("Login email", { exact: true }).fill(" host@example.test ");
  await page.getByLabel("Login password", { exact: true }).fill(" password ");
  await page.getByLabel("Signup password", { exact: true }).fill("unused secret");
  await page.getByLabel("Confirm password", { exact: true }).fill("unused secret");
  await page.getByLabel("Remember me", { exact: true }).uncheck();
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.locator("#auth-result")).toHaveText("Authenticated");
  for (const label of ["Login password", "Signup password", "Confirm password"]) await expect(page.getByLabel(label, { exact: true })).toHaveValue("");
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeEnabled();
});

test("signup validates before requesting and preserves role and trimmed identity", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/auth/signup", async route => {
    requests++;
    expect(route.request().postDataJSON()).toEqual({ name: "Island Host", email: "host@example.test", password: "password1", role: "host" });
    await route.fulfill({ json: { id: "host-1", name: "Island Host" } });
  });
  await page.getByRole("button", { name: "Switch to signup" }).click();
  const submit = page.getByRole("button", { name: "Submit", exact: true });
  await submit.click();
  await expect(page.getByRole("alert")).toHaveText("Password must be at least 8 characters.");
  await page.getByLabel("Signup password", { exact: true }).fill("password1");
  await submit.click();
  await expect(page.getByRole("alert")).toHaveText("Passwords do not match.");
  await page.getByLabel("Confirm password", { exact: true }).fill("password1");
  await page.getByLabel("Accept guidelines").uncheck();
  await submit.click();
  await expect(page.getByRole("alert")).toHaveText("Please accept the tourism guidelines.");
  expect(requests).toBe(0);
  await page.getByLabel("Accept guidelines").check();
  await page.getByLabel("Full name").fill(" Island Host ");
  await page.getByLabel("Signup email", { exact: true }).fill(" host@example.test ");
  await page.getByLabel("Role", { exact: true }).selectOption("host");
  await submit.click();
  await expect(page.locator("#auth-result")).toHaveText("Authenticated");
  expect(requests).toBe(1);
});

test("server rejection exposes the error, retains the password and allows retry", async ({ page }) => {
  await page.route("**/api/auth/login", route => route.fulfill({ status: 401, json: { error: "Incorrect credentials" } }));
  await page.getByLabel("Login password", { exact: true }).fill("keep for retry");
  const submit = page.getByRole("button", { name: "Submit", exact: true });
  await submit.click();
  await expect(page.getByRole("alert")).toHaveText("Incorrect credentials");
  await expect(page.getByLabel("Login password", { exact: true })).toHaveValue("keep for retry");
  await expect(submit).toBeEnabled();
  await expect(page.locator("#auth-result")).toBeEmpty();
});
