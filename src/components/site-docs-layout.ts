import { krakstackModules } from "@/components/krakstack-logo";
import { isRegistryItemNew } from "@/lib/registry";
import { m } from "@/paraglide/messages";
import { localizeHref } from "@/paraglide/runtime";
import { docsDefaultMessages } from "@/services/docs/components";
import type { DocsLink, DocsPageSchema } from "@/services/docs/schema";

const sectionLabels = new Map([
  ["getting-started", m.docs_section_getting_started],
  ["components", m.docs_section_components],
  ["libraries", m.docs_section_libraries],
  ["modules", m.docs_section_modules],
  ["providers", m.docs_section_providers],
  ["services", m.docs_section_services],
  ["notifications", m.docs_section_notifications],
  ["configuration", m.docs_section_configuration],
  ["registry", m.docs_section_registry],
]);

const moduleIcons = new Map(
  krakstackModules.map(({ href, icon }) => [href, icon]),
);

const sidebarParents = {
  "/docs/docs/island": "/docs/docs",
  "/docs/docs/registry-items": "/docs/docs",
  "/docs/access-table": "/docs/access",
  "/docs/permissions-input": "/docs/access",
  "/docs/asset-input": "/docs/assets",
  "/docs/asset-table": "/docs/assets",
  "/docs/webhook-delivery-table": "/docs/webhooks",
  "/docs/audit-log-table": "/docs/events",
  "/docs/events-table": "/docs/events",
  "/docs/sessions-table": "/docs/events",
  "/docs/session-details": "/docs/events",
  "/docs/tracking-notice": "/docs/events",
};

export const siteDocsLayout = (
  page: typeof DocsPageSchema.Type,
  links: readonly DocsLink[],
) => {
  const { locale } = page;
  const href = (path: string) => localizeHref(path, { locale });
  const sections = [...new Set(links.map((link) => link.section))];
  const componentsIndex = sections.indexOf("components");
  const servicesIndex = sections.indexOf("services");
  if (servicesIndex !== -1 && componentsIndex > servicesIndex) {
    sections.splice(componentsIndex, 1);
    sections.splice(servicesIndex, 0, "components");
  }
  const groups = sections.map((section) => ({
    label: sectionLabels.get(section)?.({}, { locale }) ?? section,
    items: links
      .filter(
        (link) =>
          link.section === section && link.slug !== "service-persistence",
      )
      .map((link) => ({
        href: href(link.path),
        label: link.title,
        description: link.description,
        exact: true,
        icon: moduleIcons.get(link.path),
        badge: isRegistryItemNew({ meta: { createdAt: link.createdAt } })
          ? m.registry_new({}, { locale })
          : undefined,
      })),
  }));
  const defaults = docsDefaultMessages[locale];
  return {
    locale,
    currentPath: href(page.path),
    groups,
    remoteSearch: true,
    sidebarParents: {
      ...sidebarParents,
      ...Object.fromEntries(
        links
          .filter(
            ({ section, path }) =>
              section === "notifications" && path !== "/docs/notifications",
          )
          .map(({ path }) => [path, "/docs/notifications"]),
      ),
    },
    brand: {
      href: href("/"),
      label: "KrakStack",
      subtitle: m.app_name({}, { locale }),
      imageSrc: "/brand/registry.svg",
    },
    searchLabel: defaults.search,
    searchEmpty: defaults.searchEmpty,
    skipLabel: defaults.skip,
  };
};
