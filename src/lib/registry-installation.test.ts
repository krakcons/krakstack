import { expect, it } from "@effect/vitest";
import {
  getRegistryItem,
  getRegistryRendererDirectory,
  registryItems,
} from "@/lib/registry";
import {
  getHtmlInstallItem,
  getRegistryInstallation,
  hasInstallationTabs,
} from "./registry-installation";

it("installs Access headlessly and selects only the requested table renderer", () => {
  const access = getRegistryItem("access");
  const item = getRegistryItem("access-table");
  if (!access || !item) throw new Error("Missing Access registry items");
  expect(access.type).toBe("registry:lib");
  expect(access.dependencies).toEqual(["effect@^4.2.0"]);
  expect(hasInstallationTabs(access.name)).toBe(false);
  for (const platform of ["react", "html"] as const) {
    expect(getRegistryInstallation(item, platform)).toMatchObject({
      command: `bunx shadcn@latest add @krak-stack/access-table${platform === "html" ? "-html" : ""}`,
      packagePath: `@krak-stack/registry/access/table/${platform}`,
    });
  }
});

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

it.each([
  { name: "copy-button", html: true },
  { name: "copy-value", html: true },
])(
  "keeps the source command and resolves renderer package paths for $name",
  ({ name, html }) => {
    const item = getRegistryItem(name);
    if (!item) throw new Error(`Missing ${name} registry item`);

    expect(hasInstallationTabs(name)).toBe(true);
    for (const preference of ["react", "html"] as const) {
      const renderer = html ? preference : "react";
      expect(getRegistryInstallation(item, preference)).toMatchObject({
        command: `bunx shadcn@latest add @krak-stack/${name}${renderer === "html" ? "-html" : ""}`,
        packagePath: `@krak-stack/registry/${name}/${renderer}`,
      });
    }
  },
);

const htmlSourceItems = registryItems.flatMap((item) => {
  const installItem = getHtmlInstallItem(item.name);
  return installItem ? [{ item, installItem, name: item.name }] : [];
});

it.each(htmlSourceItems)(
  "connects the $name HTML source item to a React-free renderer",
  ({ item, installItem, name }) => {
    const component = getRegistryRendererDirectory(installItem, "html");
    expect(component).toBeDefined();
    expect(getRegistryInstallation(item, "html")).toMatchObject({
      command: `bunx shadcn@latest add @krak-stack/${installItem.name}`,
      packagePath: `@krak-stack/${name === "asset-input" || name === "asset-table" ? "assets" : "registry"}/${component}/html`,
    });
    expect(getRegistryRendererDirectory(installItem, "react")).toBeUndefined();
    const reactDependencies = (installItem.dependencies ?? []).filter(
      (dependency) =>
        /^(react|react-dom|lucide-react|@base-ui\/react|@tiptap\/react)(@|$)|^@react-email\//.test(
          dependency,
        ),
    );
    expect(reactDependencies).toEqual([]);
  },
);

const reactSourceItems = registryItems.flatMap((item) =>
  (item.files ?? []).flatMap(({ path }) => {
    const component = /^src\/components\/([^/]+)\/react\/index\.tsx?$/.exec(
      path,
    )?.[1];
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
