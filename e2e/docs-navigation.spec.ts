import { expect, test } from "@playwright/test";
import { reactPreview } from "./fixtures/registry-preview";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3023";

// This regression covers the production Markdown index and router.
test.skip(
  !process.env.PLAYWRIGHT_PRODUCTION,
  "Requires a production build/server",
);

test.describe("docs introduction SSR", () => {
  test.use({ javaScriptEnabled: false });

  for (const locale of ["en", "fr"]) {
    test(`${locale}: the default docs route renders the article without JavaScript`, async ({
      page,
    }) => {
      const response = await page.goto(`${origin}/${locale}/docs`);
      expect(response?.status()).toBe(200);
      await expect(
        page.getByRole("article").getByRole("heading", { level: 1 }),
      ).toHaveText("Introduction");
    });
  }
});

test("webhook DataTable hydrates and the HTML status filter works", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${origin}/en/docs/webhook-delivery-table?pageSize=100`);
  const react = page.getByRole("tabpanel", { name: "React", exact: true });
  await expect(react.getByRole("menuitem", { name: "Filters" })).toBeVisible();
  await page.getByRole("tab", { name: /Effect UI.*HTML/ }).click();

  const html = page.getByRole("tabpanel", { name: /Effect UI.*HTML/ });
  await html
    .getByRole("menuitem", { name: "Filters", exact: true })
    .press("Enter");
  await html
    .getByRole("menuitem", { name: "Status", exact: true })
    .press("ArrowRight");
  await html.getByRole("checkbox", { name: "Failed" }).check();
  await html.getByRole("button", { name: "Apply filter" }).click();
  await expect(html.getByRole("button", { name: /View JSON/ })).toHaveCount(1);
  await expect(
    html.getByRole("button", { name: "View JSON: delivery-2" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("HTML DataTable keeps its filters after a docs query update", async ({
  page,
  context,
}) => {
  await context.addCookies([
    { name: "krakstack_docs_platform", value: "html", url: origin },
  ]);
  const response = await page.goto(`${origin}/en/docs/data-table?pageSize=20`);
  // The static fixture must already be present in the HTML sent for hydration.
  expect(await response?.text()).toContain(
    'aria-label="Actions: Localization review"',
  );
  const preview = page.getByRole("tabpanel", { name: /Effect UI.*HTML/ });
  const search = preview.getByRole("searchbox").last();
  const filters = preview
    .getByRole("menuitem", { name: "Filters", exact: true })
    .last();

  await expect(preview.locator("[aria-busy=false]").first()).toBeVisible();
  await search.fill("missing project");
  await expect(page).toHaveURL(
    (url) => url.searchParams.get("globalFilter") === "missing project",
  );
  await expect(search).toHaveValue("missing project");
  await filters.press("Enter");
  await expect(
    preview.getByRole("menuitem", { name: "Categories", exact: true }),
  ).toBeVisible();
});

for (const locale of ["en", "fr"]) {
  const loading = locale === "fr" ? "Chargement" : "Loading";
  const copyButton = locale === "fr" ? "Bouton de copie" : "Copy Button";
  test(`${locale}: Markdown-backed docs navigate without a document reload`, async ({
    page,
  }) => {
    const serverFunctions: string[] = [];
    const response = await page.goto(`${origin}/${locale}/docs/time-input`);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["cache-control"]).toBe("private, no-store");

    // Confirm hydration through a real interaction before testing navigation.
    await expect(await reactPreview(page)).toBeVisible();
    const documents: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "document") documents.push(request.url());
      if (new URL(request.url()).pathname.includes("/_serverFn/")) {
        serverFunctions.push(request.url());
      }
    });

    await page
      .getByRole("link", { name: loading, exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(
      (url) =>
        url.origin === origin && url.pathname === `/${locale}/docs/loading`,
    );
    await expect(
      page.getByRole("heading", { name: loading, exact: true }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: copyButton, exact: true })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: copyButton, exact: true }),
    ).toBeVisible();

    await page.goBack();
    await expect(
      page.getByRole("heading", { name: loading, exact: true }),
    ).toBeVisible();
    await page.goForward();
    await expect(
      page.getByRole("heading", { name: copyButton, exact: true }),
    ).toBeVisible();
    expect(documents).toEqual([]);
    expect(serverFunctions.length).toBeGreaterThan(0);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
  });
}
