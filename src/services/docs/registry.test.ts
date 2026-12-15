import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "@effect/vitest";
import { loadDocsItems, writeDocsItems } from "./registry";
import { compilePage } from "./markdown.server";

const withFixture = async (run: (dir: string) => Promise<void>) => {
  const tempRoot = join(process.cwd(), "tmp");
  await mkdir(tempRoot, { recursive: true });
  const dir = await mkdtemp(join(tempRoot, "docs-registry-"));
  try {
    await run(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};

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

it("publishes prefixed npm-only examples for the existing Docs compiler", () =>
  withFixture(async (dir) => {
    const itemsDir = join(dir, "items");
    const contentDir = join(dir, "content");
    const base = join(itemsDir, "forms/invite.");
    await Bun.write(`${base}description.en.md`, guide("invite"));
    await Bun.write(
      `${base}react.preview.tsx`,
      "throw new Error('Do not execute');",
    );
    await Bun.write(`${base}react.usage.tsx`, "<Invite />");
    await Bun.write(`${base}html.preview.ts`, "export const Preview = 1;");
    await Bun.write(`${base}native.usage.tsx`, "<InviteNative />");
    const manifest = join(dir, "registry.json");
    await Bun.write(
      manifest,
      JSON.stringify({
        items: [{ name: "invite-native", dependencies: ["example-runtime"] }],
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
    const page = compilePage(file, await Bun.file(file).text());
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
        { name: "HTML", value: "html", previewFile: `${base}html.preview.ts` },
      ],
    });
    expect(page.editSource).toBe(`${base}description.en.md`);
    const tabs = page.codeBlocks.flatMap(({ tabs }) => tabs ?? []);
    expect(
      tabs.find(
        ({ label, platform }) => label === "Package" && platform === "native",
      )?.codeBlocks,
    ).toEqual([{ code: "bun add @example/sdk", language: "sh" }]);
    expect(
      tabs.find(
        ({ label, platform }) => label === "Command" && platform === "native",
      )?.codeBlocks,
    ).toEqual([
      { code: "bunx shadcn@latest add @example/invite-native", language: "sh" },
    ]);
    expect(page.codeBlocks).toContainEqual({
      code: "<InviteNative />",
      language: "tsx",
    });
    expect(page.html).toContain(
      "<li><code data-inline-code>example-runtime</code> — Native</li>",
    );

    const handwritten = join(contentDir, "en/invite.md");
    await Bun.write(handwritten, guide("invite"));
    await expect(writeDocsItems(contentDir, pages)).rejects.toThrow("collide");
    expect(await Bun.file(file).exists()).toBe(true);
  }));

it("prefers nested platform examples to flat files", () =>
  withFixture(async (dir) => {
    const feature = join(dir, "example");
    const previewFile = join(feature, "react/preview.tsx");
    const usageFile = join(feature, "react/usage.tsx");
    await Bun.write(join(feature, "description.en.md"), guide("example"));
    await Bun.write(
      join(feature, "react.preview.tsx"),
      "export const Preview = 0;",
    );
    await Bun.write(join(feature, "react.usage.tsx"), "<Legacy />");
    await Bun.write(previewFile, "export const Preview = 1;");
    await Bun.write(usageFile, "<Example />");

    const [page] = await loadDocsItems({
      itemsDir: dir,
      platforms: [{ name: "React", value: "react" }],
    });
    expect(page?.itemExamples?.platforms).toEqual([
      { name: "React", value: "react", previewFile, usageFile },
    ]);
  }));

it("rejects a handwritten redirect before replacing generated docs", () =>
  withFixture(async (dir) => {
    const previous = join(dir, "_registry/en/previous.md");
    await Bun.write(previous, guide("previous"));
    await Bun.write(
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
    expect(await Bun.file(previous).exists()).toBe(true);
  }));

it("uses the standard manifest for source commands and shared usage", () =>
  withFixture(async (dir) => {
    const itemsDir = join(dir, "items");
    const path = join(dir, "registry.json");
    await Bun.write(
      path,
      JSON.stringify({
        items: [{ name: "example" }, { name: "example-html" }],
      }),
    );
    await Bun.write(
      join(itemsDir, "example/description.en.md"),
      guide(
        "guide",
        'install:\n  packages: ["@example/sdk"]\n  registryItem: example\n  imports: {"@/lib/example": "@example/sdk/example"}\n',
      ),
    );
    await Bun.write(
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
    expect(page?.serviceSetup).toMatchObject({
      packageCommand: "bun add @example/sdk",
      sourceCommands: [
        "bunx shadcn@latest add @example/example",
        "bunx shadcn@latest add @example/example-html",
      ],
      usage: 'import { example } from "@example/sdk/example";',
      sourceUsage: 'import { example } from "@/lib/example";',
    });
    await Bun.write(path, JSON.stringify({ items: [] }));
    await expect(loadDocsItems(options)).rejects.toThrow(
      "Unknown registry item example",
    );
  }));
