import { expect, test } from "@playwright/test";
import { parseFragment } from "parse5";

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
  request,
}) => {
  const page = await request.get("/en/docs/markdown");
  expect(page.ok()).toBe(true);
  expect(page.headers()["cache-control"]).toBe("private, no-store");
  const html = await page.text();
  expect(html).toContain("tabs-and-dependencies");

  const stylesheets = parseFragment(html.split("</head>", 1)[0])
    .childNodes.filter((node) => "tagName" in node)
    .filter(
      (link) =>
        link.tagName === "link" &&
        link.attrs.some(
          ({ name, value }) => name === "rel" && value === "stylesheet",
        ),
    )
    .map((link) => link.attrs.find(({ name }) => name === "href")?.value);
  expect(stylesheets.length).toBeGreaterThan(0);
  for (const href of stylesheets) {
    expect(href).toBeTruthy();
    const stylesheet = await request.get(href!);
    expect(stylesheet.ok(), href).toBe(true);
    expect(stylesheet.headers()["content-type"]).toContain("text/css");
  }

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

  const streamed = await request.get("/favicon.ico");
  expect(streamed.ok()).toBe(true);
  expect(streamed.headers().etag).toBeUndefined();
  expect((await streamed.body()).byteLength).toBeGreaterThan(10_000);
});
