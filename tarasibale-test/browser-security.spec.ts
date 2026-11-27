import { test, expect } from "@playwright/test";
import { preview, type PreviewServer } from "vite";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

let server: PreviewServer;
let base: string;
test.beforeAll(async () => {
  server = await preview({
    root: resolve("Frontend"),
    configFile: resolve("Frontend/vite.config.ts"),
    preview: { host: "127.0.0.1", port: 0, strictPort: false },
  });
  const address = server.httpServer.address();
  if (!address || typeof address === "string") throw new Error("Preview did not start");
  base = `http://127.0.0.1:${address.port}`;
});
test.afterAll(async () => {
  server.httpServer.closeAllConnections();
  await new Promise<void>(resolve => server.httpServer.close(() => resolve()));
});
test.beforeEach(async ({ page }) => {
  await page.route("https://www.google.com/maps/embed?**", route => route.fulfill({
    contentType: "text/html", body: "<p>Google embed fixture loaded</p>",
  }));
  // These public fixtures avoid database access and account creation.
  await page.route("**/api/**", route => {
    const path = new URL(route.request().url()).pathname;
    const data = path === "/api/catalog" ? {
      attractions: [], accommodations: [], ferryRoutes: [], cultureItems: [], hikingTrails: [], socialPosts: [],
    } : path === "/api/auth/me" ? null : [];
    return route.fulfill({ json: data });
  });
});

test("built app boots with strict headers and blocks injected inline scripts", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const response = await page.goto(base);
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  expect(response?.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  const policy = response?.headers()["content-security-policy"] ?? "";
  expect(policy).toContain("frame-ancestors 'none'");
  const html = await readFile(resolve("Frontend/dist/index.html"), "utf8");
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
    if (match[1].trim()) {
      const hash = createHash("sha256").update(match[1]).digest("base64");
      expect(policy).toContain(`'sha256-${hash}'`);
    }
  }
  await expect(page.getByRole("button", {name: "Sign In", exact: true}).first()).toBeVisible();
  await page.getByRole("button", {name: "Map", exact: true}).first().click();
  await expect(page.getByRole("heading", {name: "Sibale Google Satellite"})).toBeVisible();
  await expect(page.frameLocator('iframe[title="Google satellite map of Concepcion National High School"]').getByText("Google embed fixture loaded")).toBeVisible();
  await page.getByRole("button", {name: "Trails & Places", exact: true}).click();
  await expect(page.getByRole("heading", {name: /Sibale Island Map/})).toBeVisible();
  await page.getByRole("button", {name: /Recenter/, exact: false}).first().click();
  expect(errors).toEqual([]);
  await page.evaluate(() => {
    const injected = document.createElement("script");
    injected.textContent = "document.documentElement.dataset.cspBypassed = 'yes'";
    document.head.append(injected);
  });
  expect(await page.locator("html").getAttribute("data-csp-bypassed")).toBeNull();
});

test("built pages reject embedding even from their own origin", async ({ page }) => {
  await page.route("**/frame-probe", route => route.fulfill({
    contentType: "text/html", body: '<iframe src="/"></iframe>',
  }));
  const blocked = page.waitForEvent("console", { predicate: message => /frame-ancestors/.test(message.text()) });
  await page.goto(base + "/frame-probe");
  await blocked;
  await expect(page.frameLocator("iframe").getByRole("button", {name: "Sign In", exact: true})).toHaveCount(0);
});

test("administrator settings load from the protected endpoint without catalog settings", async ({ page }) => {
  const user = { id: "fixture-admin", name: "Fixture Admin", shortName: "Fixture", email: "admin@example.test", role: "admin", initials: "FA", isVerified: true, badge: "Administrator", joinedDate: "Nov 2026" };
  const permissions = {
    enableGroupChat: false, enableHomestayBooking: true, enableCloudVault: true,
    enablePublicReviews: true, enableSocialCommunityStream: true, enableAiConcierge: true,
    allowOnlyVerifiedGuidesToMessage: true, allowOnlyVerifiedHostsToAcceptBookings: true,
    requireLoginForReviews: true, maintenanceMode: false,
  };
  await page.route("**/api/**", route => {
    const path = new URL(route.request().url()).pathname;
    const data = path === "/api/auth/me" ? user
      : path === "/api/admin/permissions" ? permissions
      : path === "/api/bootstrap" ? { user, notifications: [], documents: [], itinerary: [], checklists: {}, bookings: [], groupMessages: [], verificationApplicants: [] }
      : path === "/api/catalog" ? { attractions: [], accommodations: [], ferryRoutes: [], cultureItems: [], hikingTrails: [], socialPosts: [] }
      : [];
    return route.fulfill({json: data});
  });
  const settingsRead = page.waitForRequest(request => request.url().endsWith("/api/admin/permissions") && request.method() === "GET");
  await page.goto(base + "/#admin");
  await settingsRead;
  await page.getByRole("button", {name: "Feature Permissions & Access", exact: true}).click();
  await expect(page.getByRole("button", {name: "Island Group Chat & Guide Channel", exact: true})).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", {name: "Require Verified Partner Status for Homestay Bookings", exact: true})).toHaveAttribute("aria-pressed", "true");
});
