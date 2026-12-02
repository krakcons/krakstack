import { RegistryDocsLayout } from "@/components/registry-docs-layout";
import { AgentsPreview } from "@/components/registry-previews/agents-preview";
import {
  getPlatformPreview,
  RegistryPlatformPreview,
} from "@/components/registry-previews/platform-preview";
import { RegistryExample } from "@/components/registry-example";
import { RegistryInstallation } from "@/components/registry-installation";
import { RegistryTabPreferencesProvider } from "@/hooks/use-registry-tab-preference";
import { registryDocsSections } from "@/lib/registry-docs-sections";
import {
  getHtmlInstallItem,
  hasInstallationTabs,
} from "@/lib/registry-installation";
import { getRegistryPreviewSource } from "@/lib/registry-preview";
import {
  defaultRegistryTabPreferences,
  getRegistryTabPreferences,
} from "@/lib/registry-tab-preferences";
import { m } from "@/paraglide/messages";
import { QueryStandard } from "@/lib/query";
import type { RegistryItem } from "@/lib/registry";
import { getRegistryItem } from "@/lib/registry";
import {
  DocsContent,
  DocsFooter,
  DocsHeader,
  DocsNotFound,
  DocsPage,
  type DocsHeading,
} from "@krak-stack/registry/docs";
import {
  getAgentsPreviewMarkdown,
  getRegistryDocsPage,
  getRegistryDocsPages,
  makeRegistryDocs,
  registryDocsShell,
} from "@/lib/registry-docs";
import { getLocale } from "@/paraglide/runtime";
import { TrackingNotice } from "@/services/events/client/tracking-notice";
import {
  Await,
  createFileRoute,
  notFound,
  redirect,
} from "@tanstack/react-router";
import {
  lazy,
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
} from "react";

const registryPreviews: Readonly<
  Record<string, LazyExoticComponent<ComponentType> | undefined>
> = Object.fromEntries([
  [
    "lint-format",
    lazy(() =>
      import("@/components/registry-previews/lint-format-preview").then(
        ({ LintFormatPreview }) => ({ default: LintFormatPreview }),
      ),
    ),
  ],
]);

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
    const agentsPreviewMarkdown =
      item?.name === "agents" ? await getAgentsPreviewMarkdown() : undefined;
    const previewSource =
      item && registryPreviews[item.name]
        ? getRegistryPreviewSource({ data: item.name })
        : Promise.resolve(null);
    return {
      agentsPreviewMarkdown,
      item,
      pages,
      resolution: { ...resolution, page },
      previewSource,
      tabPreferences:
        item && hasInstallationTabs(item.name)
          ? getRegistryTabPreferences()
          : undefined,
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
  const {
    agentsPreviewMarkdown,
    item,
    pages,
    resolution,
    previewSource,
    tabPreferences,
  } = Route.useLoaderData();
  const docs = makeRegistryDocs(pages);
  const install = item && hasInstallationTabs(item.name);
  const dependencyGroups = item ? getDependencyGroups(item) : [];
  const platformPreview = item && getPlatformPreview(item);
  const hasPreview =
    item &&
    (registryPreviews[item.name] ||
      (item.name === "agents" && agentsPreviewMarkdown));
  const toHeading = ({
    id,
    title,
  }: (typeof registryDocsSections)[keyof typeof registryDocsSections]): DocsHeading => ({
    id,
    title: title(),
    depth: 2,
  });
  const sectionHeadings = [
    ...(platformPreview || hasPreview ? [registryDocsSections.preview] : []),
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
    <RegistryTabPreferencesProvider
      key={tabPreferences ? "preferences" : "default"}
      initial={tabPreferences ?? defaultRegistryTabPreferences}
    >
      <RegistryDocsLayout docs={docs}>
        <DocsPage docs={docs} resolution={pageResolution}>
          <DocsHeader docs={docs} resolution={resolution} />
          <DocsContent docs={docs} resolution={pageResolution}>
            {platformPreview ? (
              <RegistryPlatformPreview preview={platformPreview} />
            ) : hasPreview ? (
              <Suspense
                fallback={
                  <RegistryPreview
                    agentsMarkdown={agentsPreviewMarkdown}
                    slug={item.name}
                  />
                }
              >
                <Await promise={previewSource} key={item.name}>
                  {(source) => (
                    <RegistryPreview
                      agentsMarkdown={agentsPreviewMarkdown}
                      slug={item.name}
                      source={source}
                    />
                  )}
                </Await>
              </Suspense>
            ) : null}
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
    </RegistryTabPreferencesProvider>
  );
}

const getDependencyGroups = (item: RegistryItem) =>
  [
    {
      title: m.registry_docs_dependencies(),
      items: item.dependencies,
      getHref: getNpmHref,
    },
    {
      title: m.registry_docs_dev_dependencies(),
      items: item.devDependencies,
      getHref: getNpmHref,
    },
    {
      title: m.registry_docs_registry_dependencies(),
      items: item.registryDependencies,
      getHref: getRegistryDependencyHref,
    },
  ].filter((section) => section.items?.length);

function Dependencies({
  groups,
}: {
  groups: ReturnType<typeof getDependencyGroups>;
}) {
  const { id, title } = registryDocsSections.dependencies;
  const columnsClass =
    groups.length === 1
      ? "md:grid-cols-1"
      : groups.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-3";

  return (
    <section className="mt-12 border-t pt-8" aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title()}
      </h2>
      <p className="text-muted-foreground mt-2 text-sm">
        {m.registry_docs_dependencies_description()}
      </p>
      <div className={`mt-5 grid gap-6 ${columnsClass}`}>
        {groups.map((section) => (
          <section className="grid content-start gap-2" key={section.title}>
            <h3 className="text-sm font-medium">{section.title}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {section.items?.map((dependency) => {
                const href = section.getHref(dependency);
                const external = !href.startsWith("/");

                return (
                  <li key={dependency}>
                    <a
                      className="bg-background text-foreground hover:border-primary hover:text-primary inline-flex rounded-md border px-2 py-1 font-mono text-xs transition-colors"
                      href={href}
                      rel={external ? "noreferrer" : undefined}
                      target={external ? "_blank" : undefined}
                    >
                      {dependency}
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

function getNpmHref(dependency: string) {
  return `https://www.npmjs.com/package/${encodeURIComponent(getPackageName(dependency))}`;
}

function getPackageName(dependency: string) {
  const versionSeparator = dependency.indexOf(
    "@",
    dependency.startsWith("@") ? 1 : 0,
  );
  return versionSeparator === -1
    ? dependency
    : dependency.slice(0, versionSeparator);
}

function getRegistryDependencyHref(dependency: string) {
  const registryPrefix = "@krak-stack/";
  if (dependency.startsWith(registryPrefix)) {
    return `/docs/${encodeURIComponent(dependency.slice(registryPrefix.length))}`;
  }

  return `https://ui.shadcn.com/docs/components/${dependency}`;
}

function RegistryPreview({
  agentsMarkdown,
  slug,
  source,
}: {
  agentsMarkdown?: Awaited<ReturnType<typeof getAgentsPreviewMarkdown>>;
  slug: string;
  source?: string | null;
}) {
  const Preview = registryPreviews[slug];
  if (!Preview && !(slug === "agents" && agentsMarkdown)) return null;

  return (
    <RegistryExample source={source}>
      <Suspense fallback={null}>
        {slug === "agents" && agentsMarkdown ? (
          <AgentsPreview markdown={agentsMarkdown} />
        ) : Preview ? (
          <Preview />
        ) : null}
      </Suspense>
    </RegistryExample>
  );
}
