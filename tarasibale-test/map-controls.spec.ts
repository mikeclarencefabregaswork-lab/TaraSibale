import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://www.google.com/maps/embed?*", route =>
    route.fulfill({ contentType: "text/html", body: "<p>Satellite viewer</p>" }),
  );
  await page.goto("/#map");
  await page.getByRole("button", { name: "Trails & Places", exact: true }).click();
  await expect(page.locator(".leaflet-container")).toBeVisible();
});

test("distance selections and results survive switching map viewers", async ({ page }) => {
  const calculator = page.getByRole("heading", { name: "Island Distance & Route Calculator", exact: true }).locator("..").locator("..");
  const selects = calculator.getByRole("combobox");
  await expect(selects).toHaveCount(2);
  await selects.nth(0).selectOption({ index: 1 });
  await expect(calculator.getByText("Calculated Distance:", { exact: false })).toHaveCount(0);
  await selects.nth(1).selectOption({ index: 2 });
  const result = calculator.getByText("Calculated Distance:", { exact: false });
  await expect(result).toHaveText(/Calculated Distance: \d+\.\d{2} km/);
  const values = await selects.evaluateAll(nodes => nodes.map(node => (node as HTMLSelectElement).value));
  const distance = await result.textContent();
  await page.getByRole("button", { name: "Google Satellite", exact: true }).click();
  await page.getByRole("button", { name: "Trails & Places", exact: true }).click();
  await expect(selects.nth(0)).toHaveValue(values[0]);
  await expect(selects.nth(1)).toHaveValue(values[1]);
  await expect(result).toHaveText(distance!);
  const originalViewport = page.viewportSize()!;
  await page.setViewportSize({ width: originalViewport.width < 1024 ? 1280 : 393, height: originalViewport.height });
  await expect(selects.nth(0)).toHaveValue(values[0]);
  await expect(selects.nth(1)).toHaveValue(values[1]);
  await expect(result).toHaveText(distance!);
  await selects.nth(0).selectOption("");
  await expect(result).toHaveCount(0);
  await page.setViewportSize(originalViewport);
});

test("trail details retain chart, playback, checkpoints and portfolio export restriction", async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === "mobile-chromium";
  if (mobile) await page.getByRole("button", { name: "Expand trail sheet", exact: true }).click();
  await expect(page.locator('svg[viewBox="0 0 300 70"]:visible')).toHaveCount(1);
  const simulate = page.getByRole("button", { name: mobile ? "Simulate" : "Simulate Walk", exact: true });
  const player = page.getByText("Trail Animation", { exact: true }).filter({ visible: true }).locator("..").locator("..");
  await page.clock.install();
  await simulate.click();
  await page.clock.runFor(700);
  await expect(player).toContainText("4%");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.clock.runFor(700);
  await expect(player).toContainText("4%");
  await page.getByTitle("Reset Trek", { exact: true }).filter({ visible: true }).click();
  await expect(player).toContainText("0%");
  await expect(page.getByRole("button", { name: "GPX Unavailable", exact: true })).toBeDisabled();
  // Checkpoint selection decorates the row and recenters Leaflet without replacing the trail.
  const waypointHeading = page.getByText(mobile ? /^Trail Checkpoints \(/ : /^Trail Waypoints & Checkpoints \(/);
  const waypoints = waypointHeading.locator("..").locator("div.custom-scrollbar > div");
  await waypoints.first().click();
  await expect(waypoints.first()).toHaveClass(/ring-1 ring-teal-500/);
  if (mobile) {
    await page.getByRole("button", { name: "Collapse trail sheet", exact: true }).click();
    await expect(page.getByRole("button", { name: "Expand trail sheet", exact: true })).toBeVisible();
  }
});
