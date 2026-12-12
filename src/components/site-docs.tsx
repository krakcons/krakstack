import { Docs } from "@/services/docs/components/react";
import type { DocsPage } from "@/services/docs";
import { localizeHref } from "@/paraglide/runtime";
import { LocaleSwitcher } from "@krak-stack/registry/locale-switcher";
import { ThemeSwitcher, useTheme } from "@krak-stack/registry/theme-switcher";
import { setLocale } from "@/paraglide/runtime";
import {
  getPlatformPreview,
  getPackagePreview,
  getRenderedHtmlPreview,
  preloadPackagePreview,
  preloadReactPreview,
  RegistryPlatformPreview,
} from "@/components/registry-previews/platform-preview";
import {
  NotificationsInstallation,
  RegistryInstallation,
} from "@/components/registry-installation";
import { registryPlatformIcons } from "@/components/registry-platform-icons";
import { Card } from "@/components/ui/card";
import {
  RegistryTabPreferencesProvider,
  useRegistryTabPreference,
} from "@/hooks/use-registry-tab-preference";
import { registryDocsSections } from "@/services/docs/sections";
import {
  getHtmlInstallItem,
  getRegistryInstallItem,
  hasInstallationTabs,
} from "@/lib/registry-installation";
import {
  defaultRegistryTabPreferences,
  getRegistryTabPreferences,
} from "@/lib/registry-tab-preferences";
import { m } from "@/paraglide/messages";
import {
  getRegistryItem,
  getRegistryRendererDirectory,
  type RegistryItem,
} from "@/lib/registry";
import { loadDocs } from "@/services/docs/load.functions";
import { getLocale } from "@/paraglide/runtime";
import { TrackingNotice } from "@/components/tracking-notice/react";
import { notFound, redirect, useLoaderData } from "@tanstack/react-router";
import { ArrowUpRight, Blocks, Package, PanelsTopLeft } from "lucide-react";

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
  const item = getRegistryItem(page.slug);
  const tabPreferences =
    (item && hasInstallationTabs(item.name)) ||
    getNotificationsFeature(page.editSource ?? "")
      ? getRegistryTabPreferences()
      : undefined;
  const [, renderedHtml] = await Promise.all([
    item
      ? preloadReactPreview(item)
      : preloadPackagePreview(page.editSource ?? ""),
    item && tabPreferences?.platform === "html"
      ? getRenderedHtmlPreview(item)
      : undefined,
  ]);
  return {
    item,
    links,
    page,
    tabPreferences,
    renderedHtml,
  };
};

const getNotificationsFeature = (sourceFile: string) =>
  /^packages\/notifications\/src\/components\/([^/]+)\/description\./.exec(
    sourceFile,
  )?.[1];

export const SiteDocs = ({ slug }: { slug?: string | undefined }) => {
  const data = useLoaderData({ from: "/docs/$" });
  const { tabPreferences } = data;
  return (
    <RegistryTabPreferencesProvider
      key={tabPreferences ? "preferences" : "default"}
      initial={tabPreferences ?? defaultRegistryTabPreferences}
    >
      <DocsHost data={data} slug={slug} />
    </RegistryTabPreferencesProvider>
  );
};

const sectionLabels: Readonly<Record<string, () => string>> = {
  "getting-started": m.docs_section_getting_started,
  components: m.docs_section_components,
  libraries: m.docs_section_libraries,
  layers: m.docs_section_layers,
  services: m.docs_section_services,
  assets: m.docs_section_assets,
  notifications: m.docs_section_notifications,
  configuration: m.docs_section_configuration,
  registry: m.docs_section_registry,
};

const sidebarParents = {
  "/docs/access-table": "/docs/access",
  "/docs/permissions-input": "/docs/access",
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
  const { item, page, links, renderedHtml } = data;
  const { preference: platform } = useRegistryTabPreference("platform");
  const { theme, setTheme } = useTheme();
  const locale = page.locale;
  const notifications = getNotificationsFeature(page.editSource ?? "");
  const preview = item
    ? getPlatformPreview(item)
    : getPackagePreview(page.editSource ?? "");
  const install = item && hasInstallationTabs(item.name);
  const dependencies = item
    ? getDependencyGroups(getRegistryInstallItem(item, platform))
    : [];
  const localize = (path: string) => localizeHref(path, { locale });
  const groups = Array.from(
    new Set(links.map((link) => link.section)),
    (section) => ({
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
        })),
    }),
  );
  const headings: DocsPage["headings"] = [];
  const addHeading = (section: { id: string; title: () => string }) =>
    headings.push({ id: section.id, title: section.title(), depth: 2 });
  if (preview) {
    addHeading(registryDocsSections.preview);
    addHeading(registryDocsSections.usage);
  }
  if (install || notifications) addHeading(registryDocsSections.installation);
  headings.push(...page.headings);
  if (dependencies.length) addHeading(registryDocsSections.dependencies);
  return (
    <Docs
      slug={slug}
      locale={locale}
      initialData={{ page, links }}
      options={{
        href: docsHref,
        headings,
        groups,
        sidebarParents,
        brand: {
          href: localize("/"),
          label: "KrakStack",
          subtitle: m.home_nav_docs(),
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
        beforeBody: (
          <>
            {preview && (
              <RegistryPlatformPreview
                preview={preview}
                renderedHtml={renderedHtml}
              />
            )}
            {install ? (
              <RegistryInstallation
                item={item}
                showPlatformSelector={
                  !preview?.html && getHtmlInstallItem(item.name) !== undefined
                }
              />
            ) : notifications ? (
              <NotificationsInstallation feature={notifications} />
            ) : null}
          </>
        ),
        afterBody: (
          <>
            {dependencies.length > 0 && <Dependencies groups={dependencies} />}
            {item?.name === "service-events" && (
              <TrackingNotice locale={locale} />
            )}
          </>
        ),
      }}
    />
  );
};

const getDependencyGroups = (item: RegistryItem) =>
  [
    {
      title: m.registry_docs_packages(),
      items: item.dependencies,
      describe: describePackage,
    },
    {
      title: m.registry_docs_dev_dependencies(),
      items: item.devDependencies,
      describe: describePackage,
    },
    {
      title: m.registry_docs_registry_dependencies(),
      items: item.registryDependencies,
      describe: describeRegistryDependency,
    },
  ].filter((section) => section.items?.length);

function Dependencies({
  groups,
}: {
  groups: ReturnType<typeof getDependencyGroups>;
}) {
  const { id, title } = registryDocsSections.dependencies;
  return (
    <section className="mt-12 border-t pt-8" aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title()}
      </h2>
      <p className="text-muted-foreground mt-2 text-sm">
        {m.registry_docs_dependencies_description()}
      </p>
      <div className="mt-5 grid gap-6">
        {groups.map((section) => (
          <section className="grid min-w-0 gap-3" key={section.title}>
            <h3 className="text-sm font-medium">{section.title}</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {section.items?.map((dependency) => {
                const {
                  href,
                  title,
                  detail,
                  icon: Icon,
                } = section.describe(dependency);
                const external = !href.startsWith("/");

                return (
                  <li className="min-w-0" key={dependency}>
                    <a
                      className="group focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
                      href={href}
                      rel={external ? "noreferrer" : undefined}
                      target={external ? "_blank" : undefined}
                    >
                      <Card
                        size="sm"
                        className="group-hover:bg-accent/50 h-full gap-2 px-4 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <span className="bg-muted text-muted-foreground grid size-8 shrink-0 place-items-center rounded-md">
                            <Icon aria-hidden="true" className="size-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="font-medium wrap-anywhere">
                              {title}
                            </div>
                            <div className="text-muted-foreground font-mono text-xs wrap-anywhere">
                              {detail}
                            </div>
                          </div>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="text-muted-foreground size-4 shrink-0"
                          />
                        </div>
                      </Card>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

function describePackage(dependency: string) {
  const versionSeparator = dependency.indexOf(
    "@",
    dependency.startsWith("@") ? 1 : 0,
  );
  const title =
    versionSeparator === -1
      ? dependency
      : dependency.slice(0, versionSeparator);
  const version =
    versionSeparator === -1
      ? undefined
      : dependency.slice(versionSeparator + 1);
  return {
    href: `https://www.npmjs.com/package/${encodeURIComponent(title)}`,
    title,
    detail: version ? `npm · ${version}` : "npm",
    icon: Package,
  };
}

function describeRegistryDependency(dependency: string) {
  const registryPrefix = "@krak-stack/";
  if (dependency.startsWith(registryPrefix)) {
    const name = dependency.slice(registryPrefix.length);
    const item = getRegistryItem(name);
    const platform = getRegistryRendererDirectory(item, "html")
      ? "html"
      : getRegistryRendererDirectory(item, "react")
        ? "react"
        : undefined;
    return {
      href: `/docs/${encodeURIComponent(name)}`,
      title: platform
        ? (item?.title ?? name).replace(
            / \((?:Effect UI HTML|HTML|React)\)$/,
            "",
          )
        : (item?.title ?? name),
      detail: "KrakStack",
      icon: platform ? registryPlatformIcons[`platform-${platform}`] : Blocks,
    };
  }

  return {
    href: `https://ui.shadcn.com/docs/components/${dependency}`,
    title: dependency,
    detail: "shadcn/ui",
    icon: PanelsTopLeft,
  };
}
