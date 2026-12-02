import { expect, it } from "@effect/vitest";
import { getRegistryItem, registryItems } from "@/lib/registry";
import {
  getRegistryInstallation,
  hasInstallationTabs,
} from "./registry-installation";

it("derives both install paths when the registry item and npm component names differ", () => {
  const item = getRegistryItem("support-dialog");
  if (!item) throw new Error("Missing Support registry item");

  expect(getRegistryInstallation(item, "react")).toMatchObject({
    command: "bunx shadcn@latest add @krak-stack/support-dialog",
    packagePath: "@krak-stack/registry/support/react",
  });
  expect(getRegistryInstallation(item, "html")).toMatchObject({
    command: "bunx shadcn@latest add @krak-stack/support-dialog-html",
    packagePath: "@krak-stack/registry/support/html",
  });
  expect(hasInstallationTabs(item.name)).toBe(true);
});

it.each(["copy-button", "copy-value", "editable-text"])(
  "keeps the source command and uses the React package path for %s",
  (name) => {
    const item = getRegistryItem(name);
    if (!item) throw new Error(`Missing ${name} registry item`);

    expect(hasInstallationTabs(name)).toBe(true);
    for (const preference of ["react", "html"] as const) {
      expect(getRegistryInstallation(item, preference)).toMatchObject({
        command: `bunx shadcn@latest add @krak-stack/${name}`,
        packagePath: `@krak-stack/registry/${name}/react`,
      });
    }
  },
);

const reactSourceItems = registryItems.flatMap((item) =>
  (item.files ?? []).flatMap(({ path }) => {
    const component = /^src\/components\/([^/]+)\/react\.tsx?$/.exec(path)?.[1];
    return component ? [{ item, component, name: item.name }] : [];
  }),
);

it.each(reactSourceItems)(
  "connects the $name source item to its React package entry",
  ({ item, component }) => {
    expect(hasInstallationTabs(item.name)).toBe(true);
    expect(getRegistryInstallation(item, "react")).toMatchObject({
      command: `bunx shadcn@latest add @krak-stack/${item.name}`,
      packagePath: `@krak-stack/registry/${component}/react`,
    });
  },
);
