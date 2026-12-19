import { NodeServices } from "@effect/platform-node";
import { Effect, FileSystem, Path } from "effect";
import { expect, it } from "@effect/vitest";
import {
  loadDocsItems as loadItems,
  writeDocsItems as writeItems,
} from "./registry";
import { compilePage } from "./markdown.server";
import type { DocsSourceRegistryItem } from "./schema";

const withFixture = Effect.fnUntraced(
  function* (
    run: (
      dir: string,
      fixture: {
        join: Path.Path["join"];
        write: (path: string, data: string) => Promise<void>;
        read: (path: string) => Promise<string>;
        exists: (path: string) => Promise<boolean>;
        loadDocsItems: (
          ...args: Parameters<typeof loadItems>
        ) => Promise<Effect.Success<ReturnType<typeof loadItems>>>;
        writeDocsItems: (
          ...args: Parameters<typeof writeItems>
        ) => Promise<void>;
      },
    ) => Promise<void>,
  ) {
    const fs = yield* FileSystem.FileSystem;
    const paths = yield* Path.Path;
    const dir = yield* fs.makeTempDirectoryScoped();
    const runDocs = <A, E>(
      effect: Effect.Effect<A, E, FileSystem.FileSystem | Path.Path>,
    ) =>
      Effect.runPromise(
        effect.pipe(
          Effect.provideService(FileSystem.FileSystem, fs),
          Effect.provideService(Path.Path, paths),
        ),
      );
    yield* Effect.promise(() =>
      run(dir, {
        join: paths.join,
        write: (path, data) =>
          Effect.runPromise(
            fs
              .makeDirectory(paths.dirname(path), { recursive: true })
              .pipe(Effect.andThen(fs.writeFileString(path, data))),
          ),
        read: (path) => Effect.runPromise(fs.readFileString(path)),
        exists: (path) => Effect.runPromise(fs.exists(path)),
        loadDocsItems: (...args) => runDocs(loadItems(...args)),
        writeDocsItems: (...args) => runDocs(writeItems(...args)),
      }),
    );
  },
  Effect.scoped,
  Effect.provide(NodeServices.layer),
);

const guide = (slug: string, install = "") => `---
slug: ${slug}
locale: en
title: Example
description: An example item.
section: components
order: 1
${install}---

# Example

Some content.
`;

const item = (
  name: string,
  meta: Partial<typeof DocsSourceRegistryItem.Type.meta> = {},
) =>
  JSON.stringify({
    name,
    type: "registry:component",
    meta: {
      title: { en: "Example", fr: "Exemple" },
      description: { en: "An example item.", fr: "Un exemple." },
      section: "components",
      order: 1,
      ...meta,
    },
  });

it.effect("reads localized metadata without enabling shadcn installs", () =>
  withFixture(async (dir, { join, write, loadDocsItems }) => {
    const itemsDir = join(dir, "items");
    const base = join(itemsDir, "provider/required.");
    await write(
      `${base}registry-item.json`,
      JSON.stringify({
        name: "auth-required",
        type: "registry:component",
        meta: {
          title: { en: "Auth Required", fr: "Authentification requise" },
          description: { en: "Wait for auth.", fr: "Attendez l’auth." },
          section: "components",
          order: 1,
        },
      }),
    );
    await write(`${base}description.en.md`, "# Example\n\nEnglish body.");
    await write(`${base}description.fr.md`, "# Exemple\n\nTexte français.");
    await write(`${base}react.usage.tsx`, "<AuthRequired />");

    const pages = await loadDocsItems({
      itemsDir,
      packageName: "@example/sdk",
      platforms: [{ name: "React", value: "react", registrySuffix: "" }],
    });
    expect(pages).toMatchObject([
      {
        slug: "auth-required",
        locale: "en",
        title: "Auth Required",
        description: "Wait for auth.",
        source: "English body.",
        itemExamples: { packageCommand: "bun add @example/sdk" },
      },
      {
        slug: "auth-required",
        locale: "fr",
        title: "Authentification requise",
        description: "Attendez l’auth.",
        source: "Texte français.",
      },
    ]);
    expect(pages[0]?.itemExamples?.platforms[0]?.sourceCommand).toBeUndefined();
  }),
);

it.effect(
  "publishes prefixed npm-only examples for the existing Docs compiler",
  () =>
    withFixture(
      async (
        dir,
        { join, write, read, exists, loadDocsItems, writeDocsItems },
      ) => {
        const itemsDir = join(dir, "items");
        const contentDir = join(dir, "content");
        const base = join(itemsDir, "forms/invite.");
        await write(`${base}description.en.md`, "Some content.");
        await write(`${base}registry-item.json`, item("invite"));
        await write(
          `${base}react.preview.tsx`,
          "throw new Error('Do not execute');",
        );
        await write(`${base}react.usage.tsx`, "<Invite />");
        await write(`${base}html.preview.ts`, "export const Preview = 1;");
        await write(`${base}native.usage.tsx`, "<InviteNative />");
        const manifest = join(dir, "registry.json");
        await write(
          manifest,
          JSON.stringify({
            items: [
              { name: "invite-native", dependencies: ["example-runtime"] },
            ],
          }),
        );

        const pages = await loadDocsItems({
          itemsDir,
          packageName: "@example/sdk",
          registry: { path: manifest, namespace: "@example" },
          platforms: [
            { name: "Native", value: "native" },
            { name: "HTML", value: "html" },
          ],
        });
        await writeDocsItems(contentDir, pages);
        const file = join(contentDir, "_registry/en/invite.md");
        const page = compilePage(file, await read(file));
        expect(page.itemExamples).toEqual({
          packageCommand: "bun add @example/sdk",
          platforms: [
            {
              name: "Native",
              value: "native",
              usageFile: `${base}native.usage.tsx`,
              sourceCommand: "bunx shadcn@latest add @example/invite-native",
              dependencies: ["example-runtime"],
            },
            {
              name: "HTML",
              value: "html",
              previewFile: `${base}html.preview.ts`,
            },
          ],
        });
        expect(page.editSource).toBe(`${base}description.en.md`);
        const tabs = page.codeBlocks.flatMap(({ tabs }) => tabs ?? []);
        expect(
          tabs.find(
            ({ label, platform }) =>
              label === "Package" && platform === "native",
          )?.codeBlocks,
        ).toEqual([{ code: "bun add @example/sdk", language: "sh" }]);
        expect(
          tabs.find(
            ({ label, platform }) =>
              label === "Command" && platform === "native",
          )?.codeBlocks,
        ).toEqual([
          {
            code: "bunx shadcn@latest add @example/invite-native",
            language: "sh",
          },
        ]);
        expect(page.codeBlocks).toContainEqual({
          code: "<InviteNative />",
          language: "tsx",
        });
        const dependencies = page.codeBlocks
          .at(-1)
          ?.tabs?.map(({ platform, html }) => ({ platform, html }));
        expect(dependencies).toEqual([
          {
            platform: "native",
            html: "<ul><li><code data-inline-code>example-runtime</code></li></ul>",
          },
          { platform: "html", html: "" },
        ]);

        const handwritten = join(contentDir, "en/invite.md");
        await write(handwritten, guide("invite"));
        await expect(writeDocsItems(contentDir, pages)).rejects.toThrow(
          "collide",
        );
        expect(await exists(file)).toBe(true);
      },
    ),
);

it.effect("prefers nested platform examples to flat files", () =>
  withFixture(async (dir, { join, write, loadDocsItems }) => {
    const feature = join(dir, "example");
    const previewFile = join(feature, "react/preview.tsx");
    const usageFile = join(feature, "react/usage.tsx");
    await write(join(feature, "description.en.md"), "Some content.");
    await write(join(feature, "react/registry-item.json"), item("example"));
    await write(
      join(feature, "react.preview.tsx"),
      "export const Preview = 0;",
    );
    await write(join(feature, "react.usage.tsx"), "<Legacy />");
    await write(previewFile, "export const Preview = 1;");
    await write(usageFile, "<Example />");

    const [page] = await loadDocsItems({
      itemsDir: dir,
      platforms: [{ name: "React", value: "react" }],
    });
    expect(page?.itemExamples?.platforms).toEqual([
      { name: "React", value: "react", previewFile, usageFile },
    ]);
  }),
);

it.effect("rejects frontmatter in feature descriptions", () =>
  withFixture(async (dir, { join, write, loadDocsItems }) => {
    await write(join(dir, "description.en.md"), guide("example"));
    await expect(loadDocsItems({ itemsDir: dir })).rejects.toThrow(
      "Move frontmatter",
    );
  }),
);

it.effect(
  "rejects a handwritten redirect before replacing generated docs",
  () =>
    withFixture(async (dir, { join, write, exists, writeDocsItems }) => {
      const previous = join(dir, "_registry/en/previous.md");
      await write(previous, guide("previous"));
      await write(
        join(dir, "en/reference.md"),
        guide("reference", "legacySlugs: [example]\n"),
      );
      await expect(
        writeDocsItems(dir, [
          {
            slug: "example",
            locale: "en",
            title: "Example",
            description: "A generated page.",
            section: "components",
            order: 1,
            source: "Some content.",
          },
        ]),
      ).rejects.toThrow("en/example collides");
      expect(await exists(previous)).toBe(true);
    }),
);

it.effect(
  "uses the standard manifest for source commands and shared usage",
  () =>
    withFixture(async (dir, { join, write, loadDocsItems }) => {
      const itemsDir = join(dir, "items");
      const path = join(dir, "registry.json");
      await write(
        path,
        JSON.stringify({
          items: [{ name: "example" }, { name: "example-html" }],
        }),
      );
      await write(join(itemsDir, "example/description.en.md"), "Some content.");
      await write(
        join(itemsDir, "example/registry-item.json"),
        item("example", {
          slug: "guide",
          install: {
            registryItem: "example",
            packages: ["@example/sdk"],
            imports: { "@/lib/example": "@example/sdk/example" },
          },
        }),
      );
      await write(
        join(itemsDir, "example/usage.ts"),
        'import { example } from "@/lib/example";',
      );
      const options = {
        itemsDir,
        platforms: [
          { name: "React", value: "react", registrySuffix: "" },
          { name: "HTML", value: "html" },
        ],
        registry: { path, namespace: "@example" },
      };
      const [page] = await loadDocsItems(options);
      expect(page?.slug).toBe("guide");
      expect(page?.serviceSetup).toMatchObject({
        packageCommand: "bun add @example/sdk",
        sourceCommands: [
          "bunx shadcn@latest add @example/example",
          "bunx shadcn@latest add @example/example-html",
        ],
        usage: 'import { example } from "@example/sdk/example";',
        sourceUsage: 'import { example } from "@/lib/example";',
      });
      await write(path, JSON.stringify({ items: [] }));
      await expect(loadDocsItems(options)).rejects.toThrow(
        "Unknown registry item example",
      );
    }),
);
