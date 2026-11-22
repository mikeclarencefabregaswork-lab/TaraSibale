import { expect, test } from "@playwright/test";
import { openComponentFixture } from "./component-fixture";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openComponentFixture(page, "itinerary");
  await expect(page.getByRole("heading", { name: "Day 1: Island Arrival & Warm Welcome", exact: true })).toBeVisible();
});

test("configuration regenerates day trips and ferry alternatives preserve callback identity", async ({ page }) => {
  await expect(page.getByText("Trip Cancelled", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Swap to Backup boat", exact: true }).click();
  expect(JSON.parse((await page.locator("#fixture-swap").textContent())!)).toMatchObject({ day: 1, ferryId: "backup" });
  await page.getByRole("button", { name: "Customize & Auto-Generate", exact: true }).click();
  await page.getByRole("button", { name: "1 Day", exact: true }).click();
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page.getByRole("button", { name: "Regenerate 1-Day Schedule", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Day 1: Island Day Trip & Farewell Voyage", exact: true })).toBeVisible();
  const days = JSON.parse((await page.locator("#fixture-itinerary").textContent())!);
  expect(days).toHaveLength(1);
  expect(days[0].items.map((item: { ferryId?: string }) => item.ferryId)).toEqual(["ferry-1", "ferry-2"]);
});

test("custom stops can be added, moved across days and deleted", async ({ page }) => {
  await page.getByRole("button", { name: "Add Custom Stop", exact: true }).first().click();
  await page.getByPlaceholder("e.g. Early Morning Island Coffee").fill("Coffee stop");
  await page.getByPlaceholder("Location", { exact: true }).fill("Town plaza");
  await page.getByRole("button", { name: "Save Stop", exact: true }).click();
  const remove = page.getByRole("button", { name: "Remove Coffee stop", exact: true });
  await expect(remove).toBeVisible();
  const card = remove.locator('xpath=ancestor::div[@draggable="true"]');
  const target = page.getByRole("button", { name: "Remove Watchtower", exact: true }).locator('xpath=ancestor::div[@draggable="true"]');
  const transfer = await page.evaluateHandle(() => new DataTransfer());
  await card.dispatchEvent("dragstart", { dataTransfer: transfer });
  await target.dispatchEvent("dragover", { dataTransfer: transfer });
  await target.dispatchEvent("drop", { dataTransfer: transfer });
  await expect.poll(async () => {
    const days = JSON.parse((await page.locator("#fixture-itinerary").textContent())!);
    return days.find((day: { items: { title: string }[] }) => day.items.some(item => item.title === "Coffee stop"))?.dayNumber;
  }).toBe(2);
  await remove.click();
  await expect(remove).toHaveCount(0);
});

test("toolbar copy and print invoke the existing output handlers", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (text: string) => { (window as unknown as { copiedSummary: string }).copiedSummary = text; },
    } });
    window.print = () => { (window as unknown as { printRequested: boolean }).printRequested = true; };
  });
  await page.getByTitle("Copy Itinerary Text Summary", { exact: true }).click();
  const summary = await page.evaluate(() => (window as unknown as { copiedSummary: string }).copiedSummary);
  expect(summary).toContain("SIBALE ISLAND TRIP ITINERARY (3 Days)");
  expect(summary).toContain("Arrival boat");
  expect(summary).toContain("Return boat");
  expect(summary).toContain("Confirm routes, transport schedules, and reservations before traveling.");
  await page.getByTitle("Export Clean Printable PDF / Document", { exact: true }).click();
  expect(await page.evaluate(() => (window as unknown as { printRequested: boolean }).printRequested)).toBe(true);
});
