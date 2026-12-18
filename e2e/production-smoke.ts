import { expect, test } from "@playwright/test";

test("serves the generated prerender at its canonical URL", async ({
  request,
}) => {
  test.skip(process.env.TEST_PRERENDER !== "1", "Requires a prerender build");
  const canonical = await request.get("/fr/docs");
  const file = await request.get("/fr/docs/index.html");
  expect(canonical.ok()).toBe(true);
  expect(file.ok()).toBe(true);
  expect(canonical.headers()["cache-control"]).toBe("no-cache");
  expect(await canonical.text()).toBe(await file.text());
});

test("serves SSR, the Docs API, and static assets from the production build", async ({
  page: browserPage,
  request,
}) => {
  const page = await request.get("/en/docs/markdown");
  expect(page.ok()).toBe(true);
  expect(page.headers()["cache-control"]).toBe("private, no-store");
  const html = await page.text();
  expect(html).toContain("tabs-and-dependencies");
  expect(html).toContain("data-live-preview");

  const stylesheets = await browserPage.evaluate(
    (html) =>
      Array.from(
        new DOMParser()
          .parseFromString(html, "text/html")
          .head.querySelectorAll('link[rel="stylesheet"][href]'),
        (link) => link.getAttribute("href") ?? "",
      ),
    html,
  );
  expect(stylesheets.length).toBeGreaterThan(0);
  for (const href of stylesheets) {
    expect(href).toBeTruthy();
    const stylesheet = await request.get(href);
    expect(stylesheet.ok(), href).toBe(true);
    expect(stylesheet.headers()["content-type"]).toContain("text/css");
  }

  const assets = await request.get("/en/docs/assets");
  expect(assets.ok()).toBe(true);
  expect(await assets.text()).toContain('src="/api/assets/docs"');

  const docs = await request.get("/api/docs/document?locale=fr&slug=events");
  expect(docs.ok()).toBe(true);
  expect(await docs.json()).toMatchObject({
    page: { locale: "fr", slug: "events" },
  });

  const manifest = await request.get("/manifest.json");
  expect(manifest.ok()).toBe(true);
  const etag = manifest.headers().etag;
  expect(etag).toBeTruthy();
  const cached = await request.get("/manifest.json", {
    headers: { "If-None-Match": etag! },
  });
  expect(cached.status()).toBe(304);
  const head = await request.head("/manifest.json");
  expect(head.headers().etag).toBe(etag);
  expect((await head.body()).byteLength).toBe(0);

  const streamed = await request.get("/r/registry.json");
  expect(streamed.ok()).toBe(true);
  expect(streamed.headers().etag).toBeUndefined();
  expect((await streamed.body()).byteLength).toBeGreaterThan(10_000);
});

test("serves localized brand and home pages and navigates between them", async ({
  page,
}) => {
  await page.goto("/fr/brand", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  const brandArtwork = page.locator(
    'a[download][href="/brand/github/krakstack-banner.svg"]',
  );
  await expect(brandArtwork).toBeVisible();
  const documents: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "document") documents.push(request.url());
  });
  await page.locator('a[href="/fr/"]').first().click();
  await expect(page).toHaveURL(/\/fr\/?$/);
  await expect(
    page.getByRole("link", { name: "Explorer le registre" }),
  ).toBeVisible();
  expect(documents).toEqual([]);
});

test("preserves redirects and error statuses through the production host", async ({
  request,
}) => {
  const localized = await request.get("/brand", {
    headers: { "Accept-Language": "fr" },
    maxRedirects: 0,
  });
  expect(localized.status()).toBe(307);
  expect(localized.headers().location).toMatch(/\/fr\/brand$/);

  const template = await request.get("/fr/docs/sites/template", {
    maxRedirects: 0,
  });
  expect(template.status()).toBe(301);
  expect(template.headers().location).toBe(
    "https://github.com/krakcons/krakstack-template",
  );

  const notFound = await request.get("/fr/docs/no-such-page");
  expect(notFound.status()).toBe(404);
  expect(notFound.headers()["cache-control"]).toBe("private, no-store");
  expect((await request.get("/api/no-such-endpoint")).status()).toBe(404);

  const invalid = await request.post("/api/registry/email-preview", {
    data: {},
  });
  expect(invalid.status()).toBe(400);
});

test("loads raw Markdown through the server after hydration", async ({
  page,
}) => {
  await page.goto("/en/docs/markdown", { waitUntil: "networkidle" });
  const source = page.getByRole("link", { name: "View Markdown", exact: true });
  const response = page.waitForEvent(
    "response",
    (response) =>
      response.request().isNavigationRequest() &&
      new URL(response.url()).pathname.endsWith("/markdown.md"),
  );
  await source.click();
  const markdown = await response;
  expect(markdown.ok()).toBe(true);
  expect(await markdown.text()).toContain("# ");
});

test("applies styles and the saved theme without client hydration", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.route("**/*", (route) =>
    route.request().resourceType() === "script"
      ? route.abort()
      : route.continue(),
  );
  await page.goto("/en/docs/markdown");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("body")).toHaveCSS("font-family", /Geist/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("server-renders the homepage logo and previews, then hydrates the previews in place", async ({
  page,
}) => {
  const previews = Promise.withResolvers<void>();
  await page.route("**/assets/*.js", async (route) => {
    await previews.promise;
    await route.continue();
  });
  const logo = page.waitForResponse(
    (response) => new URL(response.url()).pathname === "/brand/krakstack.svg",
  );
  const gallery = page.getByRole("region", { name: "Component gallery" });
  const increment = gallery.getByRole("button", { name: "Add 25" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let serverButton;
  try {
    await page.goto("/en/", { waitUntil: "commit" });
    expect((await logo).ok()).toBe(true);
    await expect(page.locator("header .krakstack-mark")).toHaveCSS(
      "mask-image",
      /krakstack\.svg/,
    );
    await expect(increment).toBeVisible();
    serverButton = await increment.elementHandle();
  } finally {
    previews.resolve();
  }

  await expect(async () => {
    await increment.click();
    await expect(gallery.getByText("25", { exact: true })).toBeVisible({
      timeout: 300,
    });
  }).toPass();
  expect(
    await increment.evaluate(
      (node, serverNode) => node === serverNode,
      serverButton,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("a saved React preference server-renders a live React example", async ({
  context,
  page,
  baseURL,
}) => {
  await context.addCookies([
    { name: "krakstack_docs_platform", value: "react", url: baseURL },
  ]);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto("/en/docs/async-action-button");
  expect(await response?.text()).toContain("Run example action");

  const preview = page.getByRole("tabpanel", { name: "React", exact: true });
  await preview.getByRole("button", { name: "Run example action" }).click();
  await expect(preview.getByRole("status")).toHaveText("Completed");
  expect(errors).toEqual([]);
});
