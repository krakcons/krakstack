import { expect, it } from "@effect/vitest";
import { getRegistryItem } from "@/lib/registry";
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
  expect(hasInstallationTabs("copy-button")).toBe(false);
});
