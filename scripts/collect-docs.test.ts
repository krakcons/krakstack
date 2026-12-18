import { expect, it } from "@effect/vitest";
import { NodeServices } from "@effect/platform-node";
import { Effect, FileSystem } from "effect";
import { getRegistryGroup, getRegistryItem } from "@/lib/registry";
import { compilePage } from "@/services/docs/markdown.server";
import { writeDocsItems } from "@/services/docs/registry";
import { loadRegistryDocsPages as loadPages } from "./collect-docs";

const loadRegistryDocsPages = () =>
  Effect.runPromise(loadPages.pipe(Effect.provide(NodeServices.layer)));

it("publishes registry docs only for discovered descriptions", async () => {
  const pages = await loadRegistryDocsPages();
  expect(pages.filter(({ sourceFile }) => !sourceFile)).toEqual([]);
  expect(getRegistryItem("service-notification")).toBeDefined();
  expect(pages.some(({ slug }) => slug === "service-notification")).toBe(false);
  expect(
    pages.find(({ slug, locale }) => slug === "agents" && locale === "en"),
  ).toMatchObject({
    sourceFile: "registry/items/agents/description.en.md",
    source: expect.stringContaining("## AGENTS.md"),
  });
});

it("groups the feature modules in both registry locales", async () => {
  const pages = await loadRegistryDocsPages();
  for (const locale of ["en", "fr"]) {
    expect(
      pages
        .filter((page) => page.locale === locale && page.section === "modules")
        .map(({ slug }) => slug)
        .sort(),
    ).toEqual(["assets", "events", "notifications", "webhooks"]);
  }
  const analytics = pages.find(
    ({ slug, locale }) => slug === "events" && locale === "en",
  );
  expect(analytics?.title).toBe("Analytics");
  expect(analytics?.legacySlugs).toContain("service-events");
});

it("generates matching usage for each supported service install method", async () => {
  const pages = await loadRegistryDocsPages();
  for (const locale of ["en", "fr"]) {
    const setup = (slug: string) =>
      pages.find((page) => page.slug === slug && page.locale === locale)
        ?.serviceSetup;
    expect(setup("events")?.usage).toContain("@krak-stack/registry/events");
    expect(setup("events")?.sourceUsage).toContain("@/services/events");
    expect(setup("workflow-layer")?.usage).toContain(
      "workflowEngineLayer.pipe",
    );
    expect(setup("workflow-layer")?.packageCommand).toBeUndefined();
    expect(setup("docs")?.sourceCommands).toEqual([
      "bunx shadcn@latest add @krak-stack/docs",
      "bunx shadcn@latest add @krak-stack/docs-html",
    ]);
  }
});

it.effect(
  "writes platform setup and dependencies into the site Markdown body",
  () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const pages = (yield* loadPages).filter(
        ({ slug, locale }) => slug === "markdown" && locale === "en",
      );
      const output = yield* fs.makeTempDirectoryScoped();
      yield* writeDocsItems(output, pages);
      const path = `${output}/_registry/en/markdown.md`;
      const page = compilePage(path, yield* fs.readFileString(path));
      expect(
        page.itemExamples?.platforms.map(({ previewFile }) => previewFile),
      ).toEqual([
        "src/components/markdown/react/preview.tsx",
        "src/components/markdown/html/preview.ts",
      ]);
      const tabs = page.codeBlocks.flatMap(({ tabs }) => tabs ?? []);
      expect(
        tabs.find(({ label, preview }) => label === "Effect UI HTML" && preview)
          ?.preview,
      ).toBe("html");
      expect(
        tabs.find(
          ({ label, platform }) => label === "Command" && platform === "html",
        )?.codeBlocks,
      ).toContainEqual({
        code: "bunx shadcn@latest add @krak-stack/markdown-html",
        language: "sh",
      });
      expect(
        tabs.find(
          ({ label, platform }) => label === "Package" && platform === "html",
        )?.codeBlocks,
      ).toContainEqual({
        code: "@krak-stack/registry/markdown/html",
        language: "text",
      });
      expect(page.html).toContain(
        'href="https://www.npmjs.com/package/parse5"',
      );
      expect(
        page.html.match(/href="https:\/\/www\.npmjs\.com\/package\/effect"/g),
      ).toHaveLength(1);
      expect(page.html).toContain("parse5@^8.0.1</code></a> — Effect UI HTML");
      expect(page.html).toContain('href="/en/docs/code-block-html"');
      expect(page.html).toContain(
        'href="https://ui.shadcn.com/docs/components/tabs"',
      );
      expect(page.html).not.toContain("<strong>Runtime</strong>");
      expect(
        page.headings
          .slice(page.headings.findIndex(({ id }) => id === "dependencies"))
          .map(({ id }) => id),
      ).toEqual(["dependencies"]);
      expect(
        page.headings
          .map(({ id }) => id)
          .filter((id) =>
            [
              "preview",
              "installation",
              "usage",
              "description",
              "dependencies",
            ].includes(id),
          ),
      ).toEqual([
        "preview",
        "installation",
        "usage",
        "description",
        "dependencies",
      ]);
    }).pipe(Effect.provide(NodeServices.layer)),
);

it("groups provider docs and generates setup for both install methods", async () => {
  const item = getRegistryItem("provider-cnpg");
  expect(item && getRegistryGroup(item)).toBe("Providers");
  expect(item?.files?.map(({ target }) => target)).toEqual([
    "lib/providers/cnpg/index.ts",
    "lib/providers/cnpg/types.generated.ts",
    "lib/providers/cnpg/resources.generated.ts",
    "lib/providers/cnpg/schemas.generated.ts",
  ]);

  const pages = await loadRegistryDocsPages();
  for (const locale of ["en", "fr"]) {
    expect(
      pages.find(
        ({ slug, locale: lang }) => slug === "provider-cnpg" && lang === locale,
      )?.section,
    ).toBe("providers");
    const setup = (slug: string) =>
      pages.find((page) => page.slug === slug && page.locale === locale)
        ?.serviceSetup;
    const cnpg = setup("provider-cnpg");
    expect(cnpg?.packageCommand).toContain("@alchemy.run/kubernetes@");
    expect(cnpg?.sourceCommands).toEqual([
      "bunx shadcn@latest add @krak-stack/provider-cnpg",
    ]);
    expect(cnpg?.usage).toContain('"@krak-stack/registry/providers/cnpg"');
    expect(cnpg?.sourceUsage).toContain('"@/lib/providers/cnpg"');

    expect(setup("query-helpers")?.usage).toContain(
      '"@krak-stack/registry/query"',
    );
    expect(setup("query-helpers")?.sourceUsage).toContain('"@/lib/query"');
    expect(setup("localization")?.packageCommand).toBeUndefined();
    expect(setup("localization")?.usage).toContain('"@/lib/localization"');
    expect(setup("localization")?.sourceCommands).toEqual([
      "bunx shadcn@latest add @krak-stack/localization",
    ]);
  }
});
