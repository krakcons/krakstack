import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3003";

test("keyboard toggling the desktop sidebar persists its state across reloads", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${origin}/en/docs/time-input`);
  await page.waitForLoadState("networkidle");

  const toggle = page
    .getByRole("main")
    .getByRole("button", { name: "Toggle sidebar" });
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("retrying a failed documentation request opens the requested article", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${origin}/en/docs/time-input`);
  await page.waitForLoadState("networkidle");
  await page.route(
    "**/api/docs/document?*slug=loading",
    (request) => request.fulfill({ status: 503 }),
    { times: 1 },
  );

  await page
    .locator('[data-slot="sidebar-content"]')
    .getByRole("link", { name: "Loading", exact: true })
    .click();
  const main = page.getByRole("main");
  await expect(main.getByRole("alert")).toBeVisible();
  await main.getByRole("button", { name: "Try again" }).press("Enter");
  await expect(
    main.getByRole("heading", { name: "Loading", level: 1 }),
  ).toBeVisible();
});

for (const locale of ["en", "fr"]) {
  test(`${locale}: service component links navigate from a nested sidebar list`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const base = `/${locale}/docs`;
    await page.goto(`${origin}${base}/webhooks`);

    const sidebar = page.locator('[data-slot="sidebar-content"]');
    const parent = sidebar.locator(`a[href="${base}/webhooks"]`);
    const service = sidebar.getByRole("listitem").filter({
      has: page.locator(`a[href="${base}/webhooks"]`),
    });
    const child = service
      .getByRole("list")
      .locator(`a[href="${base}/webhook-delivery-table"]`);
    await expect(
      sidebar.locator(`a[href="${base}/webhook-delivery-table"]`),
    ).toHaveCount(1);
    await expect(parent).toHaveAttribute("aria-current", "page");
    await child.click();
    await expect(child).toHaveAttribute("aria-current", "page");
    await expect(parent).not.toHaveAttribute("aria-current", "page");
  });
}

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

test("navigating to a visible sidebar link keeps the sidebar scroll position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto(`${origin}/en/docs/time-input`);
  // Let the client load so the click tests in-app navigation, not a page reload.
  await page.waitForLoadState("networkidle");

  const sidebar = page.locator('[data-slot="sidebar-content"]');
  const scrollTop = () => sidebar.evaluate((pane) => pane.scrollTop);
  await expect.poll(scrollTop).toBeGreaterThan(0);
  const before = await scrollTop();

  const nextLink = sidebar.getByRole("link", {
    name: "Timezone Input",
    exact: true,
  });
  await expect(nextLink).toBeInViewport({ ratio: 1 });
  await nextLink.click();
  await expect(nextLink).toHaveAttribute("aria-current", "page");
  expect(await scrollTop()).toBe(before);
});
