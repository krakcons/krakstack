import { getRegistryItem, type RegistryItem } from "./registry";

export const getHtmlInstallItem = (name: string) =>
  getRegistryItem(`${name}-html`);

export const hasInstallationTabs = (name: string) =>
  getHtmlInstallItem(name) !== undefined ||
  getRendererDirectory(getRegistryItem(name), "react") !== undefined;

const getRendererDirectory = (
  item: RegistryItem | undefined,
  platform: "react" | "html",
) =>
  item?.files
    ?.map(({ path }) => path.split("/"))
    .find(
      (parts) =>
        parts.length === 4 &&
        parts[0] === "src" &&
        parts[1] === "components" &&
        (platform === "react"
          ? parts[3] === "react.ts" || parts[3] === "react.tsx"
          : parts[3] === "html.ts"),
    )?.[2];

export const getRegistryInstallation = (
  item: RegistryItem,
  platform: "react" | "html",
) => {
  const htmlItem =
    platform === "html" ? getHtmlInstallItem(item.name) : undefined;
  const installItem = htmlItem ?? item;
  const renderer = htmlItem ? "html" : "react";
  const component = getRendererDirectory(installItem, renderer);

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
