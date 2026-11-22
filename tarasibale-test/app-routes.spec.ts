import { expect, test } from "@playwright/test";

test("all application routes and account aliases render their existing destinations", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("https://www.google.com/maps/embed?*", route => route.fulfill({ contentType: "text/html", body: "<p>Satellite viewer</p>" }));
  for (const [tab, title] of [
    ["explore", "TaraSibale | Sibale Island Travel Guide"],
    ["itinerary", "Itinerary | TaraSibale"],
    ["map", "Map | TaraSibale"],
    ["stay", "Stays | TaraSibale"],
    ["guide", "Culture | TaraSibale"],
    ["travel", "Travel information | TaraSibale"],
    ["group", "Travel groups | TaraSibale"],
    ["documents", "Document vault | TaraSibale"],
    ["social", "Community | TaraSibale"],
    ["reviews", "Reviews | TaraSibale"],
    ["admin", "Administration | TaraSibale"],
    ["auth", "Account | TaraSibale"],
    ["login", "Sign in | TaraSibale"],
    ["signup", "Sign up | TaraSibale"],
  ]) {
    await page.goto(`/#${tab}`, { waitUntil: "domcontentloaded" });
    await expect(page).toHaveTitle(title);
    await expect(page.locator(".page-ready")).toBeVisible();
    await expect(page.locator(".page-ready")).not.toBeEmpty();
    await expect(page).toHaveURL(new RegExp(`#${tab}$`));
  }
  expect(errors).toEqual([]);
});
