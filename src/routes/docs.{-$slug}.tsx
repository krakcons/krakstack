import { RegistryDocsLayout } from "@/components/registry-docs-layout";
import {
  getPlatformPreview,
  getRenderedHtmlPreview,
  preloadReactPreview,
  RegistryPlatformPreview,
} from "@/components/registry-previews/platform-preview";
import { RegistryInstallation } from "@/components/registry-installation";
import { registryPlatformIcons } from "@/components/registry-platform-icons";
import { Card } from "@/components/ui/card";
import {
  RegistryTabPreferencesProvider,
  useRegistryTabPreference,
} from "@/hooks/use-registry-tab-preference";
import { registryDocsSections } from "@/lib/registry-docs-sections";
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
import { QueryStandard } from "@/lib/query";
import {
  getRegistryItem,
  getRegistryRendererDirectory,
  type RegistryItem,
} from "@/lib/registry";
import {
  DocsContent,
  DocsFooter,
  DocsHeader,
  DocsNotFound,
  DocsPage,
  type DocsHeading,
} from "@krak-stack/registry/docs";
import {
  getRegistryDocsPage,
  getRegistryDocsPages,
  makeRegistryDocs,
  registryDocsShell,
} from "@/lib/registry-docs";
import { getLocale } from "@/paraglide/runtime";
import { TrackingNotice } from "@/services/events/client/tracking-notice";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { ArrowUpRight, Blocks, Package, PanelsTopLeft } from "lucide-react";

export const Route = createFileRoute("/docs/{-$slug}")({
  validateSearch: QueryStandard,
  loader: async ({ params }) => {
    const pages = await getRegistryDocsPages();
    const docs = makeRegistryDocs(pages);
    const locale = getLocale();
    const resolution = docs.resolve(params.slug, locale);
    if (!resolution) throw notFound();
    if (!resolution.canonical) {
      throw redirect({ to: resolution.page.path, statusCode: 301 });
    }
    const page = await getRegistryDocsPage({
      slug: resolution.page.slug,
      locale,
    });
    if (!page) throw notFound();
    const item = getRegistryItem(resolution.page.slug);
    const tabPreferences =
      item && hasInstallationTabs(item.name)
        ? getRegistryTabPreferences()
        : undefined;
    const [, renderedHtml] = await Promise.all([
      item && preloadReactPreview(item),
      item && tabPreferences?.platform === "html"
        ? getRenderedHtmlPreview(item)
        : undefined,
    ]);
    return {
      item,
      pages,
      resolution: { ...resolution, page },
      tabPreferences,
      renderedHtml,
    };
  },
  headers: ({ loaderData }) =>
    loaderData?.tabPreferences
      ? { "Cache-Control": "private, no-store" }
      : undefined,
  head: ({ loaderData }) => {
    const docs = makeRegistryDocs(loaderData?.pages ?? []);
    const options: Parameters<typeof docs.getHead>[0] = {
      locale: loaderData?.resolution.page.locale ?? getLocale(),
    };
    if (loaderData?.resolution.page) options.page = loaderData.resolution.page;
    return docs.getHead(options);
  },
  component: RegistryDocs,
  notFoundComponent: () => (
    <DocsNotFound docs={registryDocsShell} locale={getLocale()} />
  ),
});

function RegistryDocs() {
  const { tabPreferences } = Route.useLoaderData();
  return (
    <RegistryTabPreferencesProvider
      key={tabPreferences ? "preferences" : "default"}
      initial={tabPreferences ?? defaultRegistryTabPreferences}
    >
      <RegistryDocsBody />
    </RegistryTabPreferencesProvider>
  );
}

function RegistryDocsBody() {
  const { item, pages, resolution, renderedHtml } = Route.useLoaderData();
  const { preference: platform } = useRegistryTabPreference("platform");
  const docs = makeRegistryDocs(pages);
  const install = item && hasInstallationTabs(item.name);
  const dependencyGroups = item
    ? getDependencyGroups(getRegistryInstallItem(item, platform))
    : [];
  const platformPreview = item && getPlatformPreview(item);
  const toHeading = ({
    id,
    title,
  }: (typeof registryDocsSections)[keyof typeof registryDocsSections]): DocsHeading => ({
    id,
    title: title(),
    depth: 2,
  });
  const sectionHeadings = [
    ...(platformPreview ? [registryDocsSections.preview] : []),
    ...(platformPreview ? [registryDocsSections.usage] : []),
    ...(install ? [registryDocsSections.installation] : []),
  ].map(toHeading);
  const pageResolution =
    sectionHeadings.length || dependencyGroups.length
      ? {
          ...resolution,
          page: {
            ...resolution.page,
            headings: [
              ...sectionHeadings,
              ...resolution.page.headings,
              ...(dependencyGroups.length
                ? [toHeading(registryDocsSections.dependencies)]
                : []),
            ],
          },
        }
      : resolution;

  return (
    <RegistryDocsLayout docs={docs}>
      <DocsPage docs={docs} resolution={pageResolution}>
        <DocsHeader docs={docs} resolution={resolution} />
        <DocsContent docs={docs} resolution={pageResolution}>
          {platformPreview && (
            <RegistryPlatformPreview
              key={resolution.page.slug}
              preview={platformPreview}
              renderedHtml={renderedHtml}
            />
          )}
          {install && (
            <RegistryInstallation
              item={item}
              showPlatformSelector={
                !platformPreview?.html &&
                getHtmlInstallItem(item.name) !== undefined
              }
            />
          )}
        </DocsContent>
        {dependencyGroups.length > 0 && (
          <Dependencies groups={dependencyGroups} />
        )}
        <DocsFooter docs={docs} resolution={resolution} />
        {item?.name === "service-events" ? (
          <TrackingNotice locale={getLocale()} />
        ) : null}
      </DocsPage>
    </RegistryDocsLayout>
  );
}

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
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        {groups.map((section) => (
          <section
            className={
              groups.length === 1
                ? "grid min-w-0 content-start gap-3 sm:col-span-2"
                : "grid min-w-0 content-start gap-3"
            }
            key={section.title}
          >
            <h3 className="text-sm font-medium">{section.title}</h3>
            <ul
              className={
                groups.length === 1 ? "grid gap-3 sm:grid-cols-2" : "grid gap-3"
              }
            >
              {section.items?.map((dependency) => {
                const {
                  href,
                  title,
                  description,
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
                            {description ? (
                              <p className="text-muted-foreground mt-1 text-xs">
                                {description}
                              </p>
                            ) : (
                              detail && (
                                <div className="text-muted-foreground font-mono text-xs wrap-anywhere">
                                  {detail}
                                </div>
                              )
                            )}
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
    description: undefined,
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
      detail: undefined,
      description: item?.description,
      icon: platform ? registryPlatformIcons[`platform-${platform}`] : Blocks,
    };
  }

  return {
    href: `https://ui.shadcn.com/docs/components/${dependency}`,
    title: dependency,
    detail: "shadcn/ui",
    description: undefined,
    icon: PanelsTopLeft,
  };
}
