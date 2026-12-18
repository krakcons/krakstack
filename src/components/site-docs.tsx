import { Docs } from "@/services/docs/components/react";
import { LocaleSwitcher } from "@krak-stack/registry/locale-switcher/react";
import {
  ThemeSwitcher,
  useTheme,
} from "@krak-stack/registry/theme-switcher/react";
import {
  getPlatformPreview,
  getRenderedHtmlPreview,
  renderRegistryPreview,
} from "@/components/registry-previews/platform-preview";
import {
  RegistryTabPreferencesProvider,
  useRegistryTabPreference,
} from "@/hooks/use-registry-tab-preference";
import { getRegistryTabPreferences } from "@/lib/registry-tab-preferences";
import { isRegistryItemNew } from "@/lib/registry";
import { m } from "@/paraglide/messages";
import { getLocale, localizeHref, setLocale } from "@/paraglide/runtime";
import { loadDocs } from "@/services/docs/load.functions";
import { notFound, redirect, useLoaderData } from "@tanstack/react-router";

export const loadSiteDocs = async (slug?: string) => {
  const locale = getLocale();
  const { page, links, redirectTo } = await loadDocs({
    data: { locale, ...(slug ? { slug } : {}) },
  });
  if (!page) throw notFound();
  if (redirectTo) {
    throw redirect({
      href: localizeHref(redirectTo, { locale }),
      statusCode: 301,
    });
  }
  const preview = getPlatformPreview(page.itemExamples);
  const tabPreferences = getRegistryTabPreferences();
  const [, renderedHtml] = await Promise.all([
    preview?.react?.preload(),
    preview?.html && tabPreferences.platform === "html"
      ? getRenderedHtmlPreview(preview.html)
      : undefined,
  ]);
  return { links, page, tabPreferences, renderedHtml };
};

export const SiteDocs = ({ slug }: { slug?: string | undefined }) => {
  const data = useLoaderData({ from: "/docs/$" });
  const { tabPreferences } = data;
  return (
    <RegistryTabPreferencesProvider initial={tabPreferences}>
      <DocsHost data={data} slug={slug} />
    </RegistryTabPreferencesProvider>
  );
};

const sectionLabels: Readonly<Record<string, () => string>> = {
  "getting-started": m.docs_section_getting_started,
  components: m.docs_section_components,
  libraries: m.docs_section_libraries,
  providers: m.docs_section_providers,
  services: m.docs_section_services,
  notifications: m.docs_section_notifications,
  configuration: m.docs_section_configuration,
  registry: m.docs_section_registry,
};

const sidebarParents = {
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

const docsHref = (path: string, locale: "en" | "fr") =>
  localizeHref(path, { locale });

const DocsHost = ({
  data,
  slug,
}: {
  data: Awaited<ReturnType<typeof loadSiteDocs>>;
  slug?: string | undefined;
}) => {
  const { page, links, renderedHtml } = data;
  const { preference, select } = useRegistryTabPreference("platform");
  const installation = useRegistryTabPreference("installation");
  const { theme, setTheme } = useTheme();
  const locale = page.locale;
  const preview = getPlatformPreview(page.itemExamples);
  const sections = [...new Set(links.map((link) => link.section))];
  const componentsIndex = sections.indexOf("components");
  const servicesIndex = sections.indexOf("services");
  if (servicesIndex !== -1 && componentsIndex > servicesIndex) {
    sections.splice(componentsIndex, 1);
    sections.splice(servicesIndex, 0, "components");
  }
  const groups = sections.map((section) => ({
    label: sectionLabels[section]?.() ?? section,
    items: links
      .filter(
        (link) =>
          link.section === section && link.slug !== "service-persistence",
      )
      .map((link) => ({
        href: link.path,
        label: link.title,
        description: link.description,
        exact: true,
        ...(isRegistryItemNew({ meta: { createdAt: link.createdAt } }) && {
          badge: m.registry_new(),
        }),
      })),
  }));
  return (
    <Docs
      slug={slug}
      locale={locale}
      initialData={{ page, links }}
      options={{
        href: docsHref,
        groups,
        sidebarParents,
        brand: {
          href: localizeHref("/", { locale }),
          label: "KrakStack",
          subtitle: m.app_name(),
          imageSrc: "/brand/registry-light.svg",
        },
        headerActions: (
          <>
            <ThemeSwitcher value={theme} onChange={setTheme} />
            <LocaleSwitcher
              onLocaleChange={(next) => {
                if (next === "en" || next === "fr") void setLocale(next);
              }}
            />
          </>
        ),
        previewTabs: preview && {
          label: m.registry_docs_preview(),
          platformLabel: m.registry_docs_platform(),
          selected: preference,
          onSelect: (platform) => {
            if (platform === "react" || platform === "html") select(platform);
          },
          render: (platform) =>
            renderRegistryPreview(preview, platform, renderedHtml),
        },
        installationTabs: {
          selected: installation.preference,
          onSelect: installation.select,
        },
      }}
    />
  );
};
