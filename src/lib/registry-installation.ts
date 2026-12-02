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

export const getRegistryInstallation = (
  item: RegistryItem,
  platform: "react" | "html",
) => {
  const htmlItem =
    platform === "html" ? getHtmlInstallItem(item.name) : undefined;
  const installItem = htmlItem ?? item;
  const renderer = htmlItem ? "html" : "react";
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
