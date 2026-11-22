import { expect, test } from "@playwright/test";
import { openComponentFixture } from "./component-fixture";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openComponentFixture(page, "header");
});

test("profile shortcuts, connection setting and logout preserve their actions", async ({ page }) => {
  const trigger = page.getByTitle("User Profile & Settings", { exact: true });
  await trigger.click();
  await expect(page.getByText("traveler@example.test", { exact: true })).toBeVisible();
  await page.getByText("Connection Mode", { exact: true }).click();
  await expect(page.getByText("Offline Mode Active:", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "My Offline Passes & Vault", exact: true }).click();
  await expect(page.locator("#header-tab")).toHaveText("documents");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("button", { name: "Log Out of Sibale Account", exact: true }).click();
  await expect(page.locator("#header-action")).toHaveText("logout");
  await expect(page.getByRole("button", { name: "Sign In", exact: true })).toBeVisible();
});

test("guest controls retain auth modes, theme selection and search", async ({ page }, testInfo) => {
  await page.getByRole("button", { name: "Switch to guest", exact: true }).click();
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await expect(page.locator("#header-action")).toHaveText("auth:login");
  if (testInfo.project.name === "chromium") {
    await page.getByRole("button", { name: "Register", exact: true }).click();
    await expect(page.locator("#header-action")).toHaveText("auth:signup");
  }
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  await page.getByRole("group", { name: "Color scheme" }).getByText("Dark", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Appearance", exact: true })).toHaveAttribute("title", "Appearance: Dark");
  if (testInfo.project.name === "mobile-chromium") await page.getByTitle("Search", { exact: true }).click();
  const search = page.getByPlaceholder("Search beaches, watchtowers, homestays, ferries...").filter({ visible: true });
  await search.fill("Beach");
  await expect(page.locator("#header-search")).toHaveText("Beach");
});

test("desktop navigation preserves its active marker and More destinations", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile-chromium", "Desktop header navigation is hidden on mobile");
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  await expect(nav.getByRole("button", { name: "Map", exact: true })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: /Ferry & Travel Info/ }).click();
  await expect(page.locator("#header-tab")).toHaveText("travel");
  await expect(nav.getByRole("button", { name: "More", exact: true })).toHaveAttribute("data-nav-active", "true");
  await expect(page.getByText("More Island Tools", { exact: true })).toBeHidden();
});
