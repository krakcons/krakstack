import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3003";

for (const hydrate of [true, false]) {
  test(`opening a docs page centers its active sidebar link ${hydrate ? "with" : "without"} hydration`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    if (!hydrate) {
      // Allow the inline SSR bootstrap but prevent the client app from loading.
      await page.route("**/*", (route) =>
        route.request().resourceType() === "script"
          ? route.abort()
          : route.continue(),
      );
    }
    await page.goto(`${origin}/en/docs/time-input`);

    const sidebar = page.locator('[data-slot="sidebar-content"]');
    const activeLink = sidebar.locator('a[aria-current="page"]');
    await expect(activeLink).toHaveAttribute("href", "/en/docs/time-input");
    await expect
      .poll(async () => {
        const sidebarBox = await sidebar.boundingBox();
        const linkBox = await activeLink.boundingBox();
        if (!sidebarBox || !linkBox) return Infinity;
        const linkCenter = linkBox.y + linkBox.height / 2;
        const sidebarCenter = sidebarBox.y + sidebarBox.height / 2;
        return Math.abs(linkCenter - sidebarCenter);
      })
      .toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
}
