import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import type { DocsArticleProps, DocsLayoutProps } from "./schema";

export const docsPreview = () => {
  const locale = getLocale();
  const french = locale === "fr";
  const currentPath = `/${locale}/docs/docs`;
  const title = m.home_nav_docs();
  const description = m.home_capability_install_description();
  const heading = {
    id: "docs-preview-install",
    title: m.registry_docs_installation(),
    depth: 2 as const,
  };
  const layout: typeof DocsLayoutProps.Type = {
    locale,
    currentPath,
    brand: { label: "KrakStack", subtitle: title, href: `/${locale}` },
    groups: [
      {
        label: title,
        items: [
          { label: title, href: currentPath, exact: true, description },
          {
            label: m.home_browse_registry(),
            href: `/${locale}/docs`,
            exact: true,
          },
        ],
      },
    ],
    searchLabel: french
      ? "Rechercher dans la documentation"
      : "Search documentation",
    skipLabel: french ? "Aller au contenu" : "Skip to content",
    enableShortcut: false,
  };
  const article: typeof DocsArticleProps.Type = {
    title,
    description,
    headings: [heading],
    tocLabel: french ? "Sur cette page" : "On this page",
  };
  return { layout, article, heading, description };
};
