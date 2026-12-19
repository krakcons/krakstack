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
  const preview = page.locator("[data-markdown-preview-tabs]");
  const react = await reactPreview(page);
  await expect(react.getByRole("button", { name: "Filters" })).toBeVisible();
  await preview.getByRole("tab", { name: /Effect UI.*HTML/ }).click();

  const html = preview.getByRole("tabpanel", { name: /Effect UI.*HTML/ });
  await html
    .getByRole("button", { name: "Filters", exact: true })
    .press("Enter");
  await html
    .getByRole("menuitem", { name: "Status", exact: true })
    .press("ArrowRight");
  await html.getByRole("menuitemcheckbox", { name: "Failed" }).click();
  await expect(html.getByRole("button", { name: /View JSON/ })).toHaveCount(1);
  await expect(
    html.getByRole("button", { name: "View JSON: delivery-2" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("installation method updates the usage snippet and persists on reload", async ({
  page,
}) => {
  await page.goto(`${origin}/en/docs/events`);
  const article = page.getByRole("article");
  const installation = article.getByRole("tablist").nth(0);
  const usage = article.getByRole("tablist").nth(1);
  await expect(usage.getByRole("tab", { name: "Package" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await installation.getByRole("tab", { name: "Command" }).click();
  await expect(usage.getByRole("tab", { name: "Command" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(
    article.getByRole("tabpanel", { name: "Command" }).nth(1),
  ).toContainText("@/services/events");

  await page.reload();
  await expect(
    installation.getByRole("tab", { name: "Command" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(usage.getByRole("tab", { name: "Command" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("both Markdown previews preserve heading anchors and switch code tabs", async ({
  page,
}) => {
  await page.goto(`${origin}/en/docs/markdown`);
  const preview = page.locator("[data-markdown-preview-tabs]");
  const article = page.getByRole("article");
  const reactDependency = article.getByRole("link", {
    name: "@krak-stack/code-block-react",
    exact: true,
  });
  const htmlDependency = article.getByRole("link", {
    name: "@krak-stack/code-block-html",
    exact: true,
  });
  for (const platform of ["React", "Effect UI HTML"]) {
    await preview.getByRole("tab", { name: platform, exact: true }).click();
    const [visible, hidden] =
      platform === "React"
        ? [reactDependency, htmlDependency]
        : [htmlDependency, reactDependency];
    await expect(visible).toBeVisible();
    await expect(hidden).toHaveCount(0);
    const panel = preview.getByRole("tabpanel", {
      name: platform,
      exact: true,
    });
    const heading = panel.getByRole("heading", {
      name: "Tabs and dependencies",
    });
    await expect(heading).toHaveAttribute("id", "tabs-and-dependencies");
    await expect(heading.locator("a")).toHaveAttribute(
      "href",
      "#tabs-and-dependencies",
    );
    await expect(
      panel.getByRole("tabpanel", { name: "Package" }),
    ).toContainText("bun add @krak-stack/registry");
    await panel.getByRole("tab", { name: "Source", exact: true }).click();
    await expect(panel.getByRole("tabpanel", { name: "Source" })).toContainText(
      "bunx shadcn@latest add @krak-stack/markdown-html",
    );
  }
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
  const preview = page
    .locator("[data-markdown-preview-tabs]")
    .getByRole("tabpanel", { name: /Effect UI.*HTML/ });
  const search = preview.getByRole("searchbox").last();
  const filters = preview
    .getByRole("button", { name: "Filters", exact: true })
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
    const documentRequests: string[] = [];
    const response = await page.goto(`${origin}/${locale}/docs/time-input`);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["cache-control"]).toBe("private, no-store");

    // Confirm hydration through a real interaction before testing navigation.
    await expect(await reactPreview(page)).toBeVisible();
    const documents: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "document") documents.push(request.url());
      if (new URL(request.url()).pathname === "/api/docs/document") {
        documentRequests.push(request.url());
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
    expect(documentRequests.length).toBeGreaterThan(0);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
  });
}
