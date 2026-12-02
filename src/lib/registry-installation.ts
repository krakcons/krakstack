import {
  getRegistryItem,
  getRegistryRendererDirectory,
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
  const renderer = installItem === item ? "react" : "html";
  const component = getRegistryRendererDirectory(installItem, renderer);

  return {
    command: `bunx shadcn@latest add @krak-stack/${installItem.name}`,
    packagePath: component
      ? `@krak-stack/registry/${component}/${renderer}`
      : undefined,
    workspaceOnly: installItem.dependencies?.some((dependency) =>
      dependency.endsWith("@workspace:*"),
    ),
  };
};
