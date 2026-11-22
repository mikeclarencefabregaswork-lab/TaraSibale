import { openComponentFixture } from "./component-fixture";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await openComponentFixture(page, "admin");
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("landmark editor preserves presets, Enter-to-add tags, save and edit", async ({ page }) => {
  await page.getByRole("button", { name: "Add New Landmark", exact: false }).click();
  const dialog = page.getByRole("dialog", { name: "Add New Sibale Landmark", exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByPlaceholder("e.g. Dampali Sea Arch & Marine Cave").fill("Test Beach");
  await dialog.getByRole("button", { name: "Bachawan", exact: true }).click();
  await dialog.getByRole("button", { name: "Tropical Beach Cove", exact: true }).click();
  await dialog.getByPlaceholder("Describe the natural beauty, history, and what travelers can expect...").fill("Island landmark");
  await dialog.getByPlaceholder("Type a feature and press Enter (e.g. Snorkeling, Sea Turtles)").fill("Quiet beach");
  await page.keyboard.press("Enter");
  await expect(page.locator("#saved-attractions")).toHaveText("[]");
  await expect(dialog.getByText("Quiet beach", { exact: false })).toBeVisible();
  await dialog.getByRole("button", { name: "Register Landmark to Website" }).click();
  await expect(dialog).toBeHidden();
  const records = JSON.parse((await page.locator("#saved-attractions").textContent())!);
  expect(records).toHaveLength(1);
  expect(records[0]).toMatchObject({ name: "Test Beach", lat: 12.9284, lng: 121.7152 });
  expect(records[0].highlights).toContain("Quiet beach");
  await page.getByRole("button", { name: "Landmarks (1)", exact: true }).click();
  await page.getByRole("button", { name: "Edit Info", exact: true }).click();
  const editor = page.getByRole("dialog", { name: "Edit Island Landmark", exact: true });
  await expect(editor.getByPlaceholder("e.g. Dampali Sea Arch & Marine Cave")).toHaveValue("Test Beach");
  await editor.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(editor).toBeHidden();
});

test("accommodation editor keeps its independent fields and saves lodging", async ({ page }) => {
  await page.getByRole("button", { name: "Add Accommodation", exact: false }).click();
  const dialog = page.getByRole("dialog", { name: "Register New Accommodation", exact: true });
  await dialog.getByPlaceholder("e.g. Dampali Ocean View Native Homestay").fill("Test Homestay");
  await dialog.getByPlaceholder("Describe rooms, sea views, solar power, homemade meals, etc.").fill("Family lodging");
  await dialog.getByLabel("Homestay Photo URL", { exact: true }).fill("https://example.test/homestay.jpg");
  await dialog.getByRole("button", { name: "Register Lodging to Website" }).click();
  await expect(dialog).toBeHidden();
  const records = JSON.parse((await page.locator("#saved-accommodations").textContent())!);
  expect(records).toHaveLength(1);
  expect(records[0]).toMatchObject({ name: "Test Homestay", type: "homestay", image: "https://example.test/homestay.jpg", description: "Family lodging" });
});

test("verification and permission sections retain filters and the locked review requirement", async ({ page }) => {
  await page.getByRole("button", { name: "Review Verifications", exact: false }).click();
  await page.getByRole("button", { name: "APPROVED", exact: true }).click();
  await expect(page.getByRole("button", { name: "Approve & Certify", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Revert to Pending", exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Feature Permissions & Access", exact: true }).click();
  const requirement = page.getByRole("button", { name: "Signed-In Account Required for Reviews", exact: true });
  await expect(requirement).toBeDisabled();
  await expect(requirement).toHaveAttribute("aria-pressed", "true");
  const chat = page.getByRole("button", { name: "Island Group Chat & Guide Channel", exact: true });
  await chat.click();
  await expect(chat).toHaveAttribute("aria-pressed", "false");
});
