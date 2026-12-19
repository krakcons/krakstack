import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3003";

test("the French homepage can find registry items by their install name", async ({
  page,
}) => {
  await page.goto(`${origin}/fr/`);
  const trigger = page.getByRole("button", {
    name: "Rechercher dans le registre...",
  });
  const dialog = page.getByRole("dialog", { name: "Recherche du registre" });
  await expect(async () => {
    if (!(await dialog.isVisible())) await trigger.click();
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 5000 });
  await dialog.getByRole("combobox").fill("hint");
  await dialog.getByRole("option", { name: /Indication contextuelle/ }).click();
  await expect(page).toHaveURL(/\/fr\/docs\/hint$/);
});

test("editing the registry search returns the results to the top", async ({
  page,
}) => {
  await page.goto(`${origin}/en/`);
  const trigger = page.getByRole("button", { name: "Search registry..." });
  const dialog = page.getByRole("dialog", { name: "Registry search" });
  const input = dialog.getByRole("combobox");
  const inputFrame = input.locator("xpath=..");
  const results = dialog.getByRole("listbox");
  const clear = dialog.getByRole("button", { name: "Clear search" });
  const scrollTop = () => results.evaluate((list) => list.scrollTop);

  // The server-rendered trigger can be visible before it is interactive.
  await expect(async () => {
    if (!(await dialog.isVisible())) await trigger.click();
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 5000 });

  await expect(input).toBeFocused();
  await expect(clear).toBeHidden();
  await results.evaluate((list) => {
    list.scrollTop = list.scrollHeight;
  });
  await expect.poll(scrollTop).toBeGreaterThan(0);

  await input.press("a");
  await expect(input).toHaveValue("a");
  await expect.poll(scrollTop).toBe(0);

  await expect
    .poll(async () => {
      const [field, button] = await Promise.all([
        inputFrame.boundingBox(),
        clear.boundingBox(),
      ]);
      if (!field || !button) return false;
      const fieldCenter = field.y + field.height / 2;
      const buttonCenter = button.y + button.height / 2;
      return (
        Math.abs(fieldCenter - buttonCenter) < 1 &&
        button.x > field.x &&
        button.x + button.width < field.x + field.width &&
        button.y > field.y &&
        button.y + button.height < field.y + field.height
      );
    })
    .toBe(true);
  await results.evaluate((list) => {
    list.scrollTop = list.scrollHeight;
  });
  await expect.poll(scrollTop).toBeGreaterThan(0);
  await clear.click();
  await expect(dialog).toBeVisible();
  await expect(input).toHaveValue("");
  await expect(input).toBeFocused();
  await expect.poll(scrollTop).toBe(0);

  await input.fill("picker");
  await clear.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(input).toHaveValue("");
  await expect(input).toBeFocused();
  await input.press("Escape");
  await expect(dialog).toBeHidden();
});

test("the registry search keeps its results until the close transition finishes", async ({
  page,
}) => {
  await page.goto(`${origin}/en/`);
  await page.addStyleTag({
    content:
      '[role="dialog"][data-ending-style] { transition-duration: 800ms; }',
  });
  const trigger = page.getByRole("button", { name: "Search registry..." });
  const dialog = page.getByRole("dialog", { name: "Registry search" });
  const input = dialog.getByRole("combobox");
  await expect(async () => {
    if (!(await dialog.isVisible())) await trigger.click();
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 5000 });

  await input.fill("hint");
  await expect(dialog.getByRole("option", { name: /Hint/ })).toBeVisible();
  const filteredCount = await dialog.getByRole("option").count();
  await input.press("Escape");

  // The exiting dialog is inert, so inspect its rendered content directly.
  const exiting = page.locator('[role="dialog"][data-ending-style]');
  await expect(exiting.locator("input")).toHaveValue("hint");
  await expect(exiting.locator('[role="option"]')).toHaveCount(filteredCount);
  await expect(exiting).toHaveCount(0);
  await trigger.click();
  await expect(input).toHaveValue("");
});

test("docs search responds before its index loads and searches full text locally", async ({
  page,
}) => {
  const indexRequests: string[] = [];
  const searchRequests: string[] = [];
  const indexReady = Promise.withResolvers<void>();
  const releaseIndex = Promise.withResolvers<void>();
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/docs/search")
      searchRequests.push(request.url());
  });
  await page.route("**/api/docs/search-index?*", async (route) => {
    indexRequests.push(route.request().url());
    indexReady.resolve();
    await releaseIndex.promise;
    await route.continue();
  });
  await page.goto(`${origin}/en/docs/search-menu`);
  const trigger = page
    .getByRole("button", { name: "Search documentation...", exact: true })
    .filter({ visible: true });
  const dialog = page.getByRole("dialog", { name: "Search documentation" });
  const input = dialog.getByRole("combobox");
  const options = dialog.getByRole("option");

  try {
    expect(indexRequests).toEqual([]);
    await expect(async () => {
      if (!(await dialog.isVisible())) await trigger.click();
      await expect(dialog).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 5000 });
    await indexReady.promise;
    await input.press("F");
    await expect(options.first()).toContainText("File Input");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      (await options.first().getAttribute("id"))!,
    );
    await input.press("ArrowDown");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      (await options.nth(1).getAttribute("id"))!,
    );

    await input.press("i");
    await expect(input).toHaveValue("Fi");
    await expect(options.first()).toContainText("File Input");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      (await options.first().getAttribute("id"))!,
    );
  } finally {
    releaseIndex.resolve();
  }
  await input.fill("another filter pass");
  await expect(options.filter({ hasText: "Search Menu" })).toBeVisible();
  expect(
    indexRequests.map((url) => new URL(url).searchParams.get("locale")),
  ).toEqual(["en"]);
  expect(searchRequests).toEqual([]);
});

test("docs search falls back to server search if the index fails", async ({
  page,
}) => {
  await page.route("**/api/docs/search-index?*", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto(`${origin}/en/docs/search-menu`);
  const trigger = page
    .getByRole("button", { name: "Search documentation...", exact: true })
    .filter({ visible: true });
  const dialog = page.getByRole("dialog", { name: "Search documentation" });
  await expect(async () => {
    if (!(await dialog.isVisible())) await trigger.click();
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 5000 });
  const fallback = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname === "/api/docs/search" &&
      url.searchParams.get("q") === "another filter pass"
    );
  });
  await dialog.getByRole("combobox").fill("another filter pass");
  expect((await fallback).ok()).toBe(true);
  await expect(
    dialog.getByRole("option").filter({ hasText: "Search Menu" }),
  ).toBeVisible();
});

test("docs search reuses its index after opening a result", async ({
  page,
}) => {
  // Vite's module requests can fill the default resource timing buffer.
  await page.addInitScript(() => performance.setResourceTimingBufferSize(2000));
  const indexPath = "/api/docs/search-index";
  const indexTransfer = () =>
    page.evaluate((path) => {
      return performance
        .getEntriesByType("resource")
        .filter(
          (entry): entry is PerformanceResourceTiming =>
            entry instanceof PerformanceResourceTiming &&
            new URL(entry.name).pathname === path,
        )
        .reduce((bytes, entry) => bytes + entry.transferSize, 0);
    }, indexPath);
  const dialog = page.getByRole("dialog", { name: "Search documentation" });
  const trigger = page
    .getByRole("button", { name: "Search documentation...", exact: true })
    .filter({ visible: true });
  const openSearch = () =>
    expect(async () => {
      if (!(await dialog.isVisible())) await trigger.click();
      await expect(dialog).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 5000 });

  await page.goto(`${origin}/en/docs/search-menu`);
  await openSearch();
  await expect.poll(indexTransfer).toBeGreaterThan(0);
  const transferred = await indexTransfer();
  await dialog.getByRole("combobox").fill("file input");
  await dialog
    .getByRole("option")
    .filter({ hasText: "File Input" })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/docs\/file-input$/);
  await expect(
    page.getByRole("heading", { name: "File Input", level: 1 }),
  ).toBeVisible();
  await expect(dialog).toBeHidden();
  await openSearch();
  await expect(dialog.getByRole("combobox")).toHaveValue("");
  await dialog.getByRole("combobox").fill("another filter pass");
  await expect(
    dialog.getByRole("option").filter({ hasText: "Search Menu" }),
  ).toBeVisible();
  expect(await indexTransfer()).toBe(transferred);
});
