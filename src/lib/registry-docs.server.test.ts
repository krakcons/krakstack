import { describe, expect, it } from "@effect/vitest";
import { createDocsSource } from "@krak-stack/registry/docs";

import { loadRegistryDocsPages } from "./registry-docs.server";
import {
  indexToRegistryDocsPages,
  RegistryDocsIndex,
  toRegistryDocsIndex,
} from "./registry-docs.schema";
import { Schema } from "effect";
import { registryItems } from "@/lib/registry";

describe("registry documentation assembly", () => {
  it("keeps navigation, aliases, and full-text search without shipping page bodies", async () => {
    const pages = await loadRegistryDocsPages();
    const index = Schema.decodeSync(RegistryDocsIndex)(
      toRegistryDocsIndex(pages),
    );
    const indexedPages = indexToRegistryDocsPages(index);
    const source = createDocsSource({
      pages: indexedPages,
      locales: ["en", "fr"],
    });
    for (const page of pages) {
      const indexed = source.getPage(page.slug, page.locale);
      expect(indexed).toEqual({
        ...page,
        html: "",
        source: "",
        codeBlocks: [],
      });
      for (const alias of page.legacySlugs ?? []) {
        expect(source.resolvePage(alias, page.locale)?.slug).toBe(page.slug);
      }
    }
    expect(JSON.stringify(index).length).toBeLessThan(
      JSON.stringify(pages).length / 2,
    );
  });

  it("loads unique localized pages and uses the engine guide instead of registry copy", async () => {
    const pages = await loadRegistryDocsPages();
    expect(() =>
      createDocsSource({ pages, locales: ["en", "fr"] }),
    ).not.toThrow();
    expect(pages.some((page) => page.slug === "workflow-runners")).toBe(false);
    for (const locale of ["en", "fr"]) {
      const engines = pages.filter(
        (page) => page.slug === "workflow-layer" && page.locale === locale,
      );
      expect(engines).toHaveLength(1);
      expect(engines[0]?.path).toBe("/docs/workflow-layer");
      expect(engines[0]?.headings.map((heading) => heading.title)).toEqual(
        locale === "en"
          ? [
              "Install",
              "Workflow examples",
              "Runners",
              "Single (Simple)",
              "HTTP (Recommended)",
            ]
          : [
              "Installation",
              "Exemples de workflows",
              "Runners",
              "Single (Simple)",
              "HTTP (Recommandé)",
            ],
      );
      expect(
        engines[0]?.codeBlocks.some((block) =>
          block.code.includes("BunClusterHttp.layer"),
        ),
      ).toBe(true);
      expect(
        engines[0]?.codeBlocks.some((block) =>
          block.code.includes("SingleRunner.layer"),
        ),
      ).toBe(true);
    }
  });

  it("keeps platform install targets under one localized component page", async () => {
    const pages = await loadRegistryDocsPages();
    const dualRendererNames = [
      "danger-confirmation",
      "support-dialog",
      "krakstack-provider",
    ];
    for (const name of [
      ...dualRendererNames,
      "copy-button",
      "copy-value",
      "editable-text",
    ]) {
      expect(pages.filter((page) => page.slug === name)).toHaveLength(2);
      expect(pages.some((page) => page.slug === `${name}-html`)).toBe(false);
      for (const page of pages.filter((page) => page.slug === name)) {
        if (dualRendererNames.includes(name)) {
          expect(page.legacySlugs).toContain(`${name}-html`);
        }
        if (name !== "krakstack-provider") {
          const directory = name === "support-dialog" ? "support" : name;
          expect(page.sourceFile).toBe(
            `src/components/${directory}/description.${page.locale}.md`,
          );
        }
      }
    }
  });

  it("loads colocated descriptions for registry features", async () => {
    const pages = await loadRegistryDocsPages();
    for (const item of registryItems) {
      // The provider has no standalone view; its contract is documented in
      // the shared setup and in the registry item.
      if (item.name === "krakstack-provider") continue;
      const renderer = item.files?.find(({ path }) =>
        /^(?:packages\/[^/]+\/)?src\/components\/[^/]+\/react\.tsx?$/.test(
          path,
        ),
      );
      if (!renderer) continue;
      const dir = renderer.path.slice(0, renderer.path.lastIndexOf("/"));
      for (const locale of ["en", "fr"]) {
        const page = pages.find(
          (page) => page.slug === item.name && page.locale === locale,
        );
        expect(page?.sourceFile).toBe(`${dir}/description.${locale}.md`);
      }
    }
  });
});
