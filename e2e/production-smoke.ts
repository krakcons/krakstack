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
  request,
}) => {
  const page = await request.get("/en/docs/markdown");
  expect(page.ok()).toBe(true);
  expect(page.headers()["cache-control"]).toBe("private, no-store");
  expect(await page.text()).toContain("tabs-and-dependencies");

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
