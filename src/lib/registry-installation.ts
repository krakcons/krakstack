import {
  getRegistryItem,
  getRegistryRendererDirectory,
  getRegistryRendererPath,
  type RegistryItem,
} from "./registry";

export const getHtmlInstallItem = (name: string) =>
  getRegistryItem(`${name}-html`);

export const hasInstallationTabs = (name: string) =>
  getHtmlInstallItem(name) !== undefined ||
  getRegistryRendererDirectory(getRegistryItem(name), "react") !== undefined;

export const getRegistryInstallItem = (
  item: RegistryItem,
  platform: "react" | "html",
) => (platform === "html" ? (getHtmlInstallItem(item.name) ?? item) : item);

export const getRegistryInstallation = (
  item: RegistryItem,
  platform: "react" | "html",
) => {
  const installItem = getRegistryInstallItem(item, platform);
  const renderer = getRegistryRendererPath(installItem, platform)
    ? platform
    : "react";
  const component = getRegistryRendererDirectory(installItem, renderer);
  const packageName = getRegistryRendererPath(
    installItem,
    renderer,
  )?.startsWith("packages/assets/")
    ? "@krak-stack/assets"
    : "@krak-stack/registry";

  return {
    command: `bunx shadcn@latest add @krak-stack/${installItem.name}`,
    packageName,
    packagePath: component
      ? `${packageName}/${component}/${renderer}`
      : undefined,
    workspaceOnly: installItem.dependencies?.some((dependency) =>
      dependency.endsWith("@workspace:*"),
    ),
  };
};
