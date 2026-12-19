import type { ReactNode } from "react";
import {
  Blocks,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { AppBrand } from "@/components/ui/app-brand";
import { Loading } from "@/components/ui/loading";
import { SearchMenu } from "@/components/ui/search-menu";
import { SidebarLayout } from "@/components/ui/sidebar-layout";
import { React } from "@/lib/effect-ui-adapter/react";
import { useId } from "react";
import { Component } from "effect/ui";
import { AsyncResult } from "effect/reactivity";
import {
  MarkdownContent,
  type MarkdownInstallationTabs,
  type MarkdownPreviewTabs,
} from "../../../../components/markdown/react";
export {
  makeHtmlPreviewMount,
  PlatformPreview,
  type MountPreview,
  type RenderedHtmlPreview,
} from "./platform-preview";
import { markdownTitleClass } from "../../../../components/markdown/classes";
import {
  DocsDocument,
  docsBrowserDocumentLayer,
  docsSearchIndexLayer,
  docsSearchLayer,
} from "../../client";
import { DocsLocale, type DocsDocumentSchema } from "../../schema";
import { Schema } from "effect";
import {
  docsArticleClasses as articleClasses,
  docsFooterClasses as footerClasses,
} from "../classes";
import {
  DocsMessage,
  defaultDocsHref,
  docsOptions,
  docsBehaviours,
  docsDefaultMessages,
  docsGroups,
  docsPageNeighbors,
  docsSidebarGroups,
  isDocsDocumentLoading,
  docsSearchResults,
  type DocsHref,
} from "../index";
import type { DocsArticleProps, DocsLayoutProps, DocsProps } from "../schema";

const model = React.component(docsOptions)
  .make(docsBehaviours)
  .pipe(
    Component.provide(docsSearchIndexLayer),
    Component.provide(docsSearchLayer),
  );

const documentModel = React.component({
  name: "DocsDocument",
  props: Schema.Struct({
    locale: DocsLocale,
    slug: Schema.optional(Schema.String),
    prefetched: Schema.Boolean,
  }),
  model: Schema.Null,
  message: Schema.Never,
  queries: {
    document: {
      query: DocsDocument,
      args: ({ props }) =>
        props.prefetched
          ? undefined
          : {
              locale: props.locale,
              ...(props.slug && { slug: props.slug }),
            },
    },
  },
})
  .make({
    init: ($) => $.set(null),
    update: () => null,
  })
  .pipe(Component.provide(docsBrowserDocumentLayer));

export type DocsOptions = Partial<
  Omit<
    typeof DocsLayoutProps.Type,
    "locale" | "currentPath" | "searchLabel" | "searchEmpty" | "skipLabel"
  >
> & {
  href?: DocsHref;
  headerActions?: ReactNode;
  beforeBody?: ReactNode;
  previewTabs?: MarkdownPreviewTabs;
  installationTabs?: MarkdownInstallationTabs;
  afterBody?: ReactNode;
  headings?: typeof DocsArticleProps.Type.headings;
};

export type ReactDocsProps = DocsProps & {
  initialData?: typeof DocsDocumentSchema.Type;
  options?: DocsOptions;
};

export const Docs = ({
  slug,
  locale: requestedLocale,
  messages,
  initialData,
  options,
}: ReactDocsProps) => {
  const locale = requestedLocale ?? initialData?.page?.locale ?? "en";
  const initial =
    initialData?.page?.slug === (slug || "introduction") &&
    initialData.page.locale === locale
      ? initialData
      : undefined;
  const { queries } = React.useView(documentModel, {
    locale,
    slug,
    prefetched: initial !== undefined,
  });
  const result = queries?.document;
  const data =
    initial ??
    (result && AsyncResult.isSuccess(result) ? result.value : undefined);
  const loading =
    !initial && isDocsDocumentLoading(result, data?.page, locale, slug);
  const page = loading ? undefined : data?.page;
  const {
    href: localize = defaultDocsHref,
    headerActions,
    beforeBody,
    previewTabs,
    installationTabs,
    afterBody,
    headings,
    ...layout
  } = options ?? {};
  const href = (path: string) => localize(path, locale);
  const defaults = docsDefaultMessages[locale];
  const source = page?.rawPath && (messages?.source ?? defaults.source);
  const groups =
    layout.groups?.map(({ label, items }) => ({
      label,
      items: items.map((item) => ({
        ...item,
        href: item.external ? item.href : href(item.href),
      })),
    })) ?? docsGroups(data?.links ?? [], href, messages?.sections);
  const currentPath = href(
    page?.path ?? (slug && slug !== "introduction" ? `/docs/${slug}` : "/docs"),
  );
  const { previous, next } = docsPageNeighbors(groups, currentPath);
  const title = page?.title ?? messages?.notFound ?? defaults.notFound;
  return (
    <DocsLayout
      {...layout}
      locale={locale}
      currentPath={currentPath}
      brand={layout.brand ?? { href: href("/docs"), label: defaults.search }}
      groups={groups}
      remoteSearch={layout.remoteSearch ?? true}
      searchLabel={messages?.search ?? defaults.search}
      searchEmpty={messages?.searchEmpty ?? defaults.searchEmpty}
      skipLabel={messages?.skip ?? defaults.skip}
      headerActions={headerActions}
      searchHref={href}
    >
      {loading ? (
        <Loading
          locale={locale}
          label={messages?.loading ?? defaults.loading}
          variant="centered"
        />
      ) : (
        <DocsArticle
          title={title}
          description={page?.description}
          headings={headings ?? page?.headings ?? []}
          tocLabel={messages?.toc ?? defaults.toc}
        >
          {beforeBody}
          {page && (
            <MarkdownContent
              html={page.html}
              codeBlocks={page.codeBlocks}
              locale={page.locale}
              previewTabs={previewTabs}
              installationTabs={installationTabs}
            />
          )}
          {afterBody}
          {page && (source || previous || next) && (
            <footer className={footerClasses.footer}>
              {source && (
                <a className={footerClasses.source} href={page.rawPath}>
                  {source}
                </a>
              )}
              {(previous || next) && (
                <nav
                  aria-label={
                    messages?.pageNavigation ?? defaults.pageNavigation
                  }
                  className={footerClasses.nav}
                >
                  {previous && (
                    <a
                      className={footerClasses.card}
                      href={previous.href}
                      rel="prev"
                    >
                      <span className={footerClasses.label}>
                        <ChevronLeft
                          aria-hidden="true"
                          className={footerClasses.icon}
                        />
                        {messages?.previous ?? defaults.previous}
                      </span>
                      <span className={footerClasses.title}>
                        {previous.label}
                      </span>
                    </a>
                  )}
                  {next && (
                    <a
                      className={`${footerClasses.card} ${footerClasses.next}`}
                      href={next.href}
                      rel="next"
                    >
                      <span className={`${footerClasses.label} justify-end`}>
                        {messages?.next ?? defaults.next}
                        <ChevronRight
                          aria-hidden="true"
                          className={footerClasses.icon}
                        />
                      </span>
                      <span className={footerClasses.title}>{next.label}</span>
                    </a>
                  )}
                </nav>
              )}
            </footer>
          )}
        </DocsArticle>
      )}
    </DocsLayout>
  );
};

export const DocsLayout = ({
  children,
  headerActions,
  onSelect,
  searchHref,
  ...props
}: typeof DocsLayoutProps.Type & {
  children: ReactNode;
  headerActions?: ReactNode;
  onSelect?: (href: string) => void;
  searchHref?: (path: string) => string;
}) => {
  const {
    model: { query },
    send,
    queries,
  } = React.useView(model, {
    locale: props.locale,
    remoteSearch: props.remoteSearch,
  });
  const contentId = useId();
  const {
    brand,
    groups,
    repository,
    locale,
    searchLabel,
    searchEmpty,
    enableShortcut,
    skipLabel,
  } = props;
  return (
    <>
      <a
        href={`#${contentId}`}
        className="bg-background sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:p-2"
      >
        {skipLabel}
      </a>
      <SidebarLayout
        currentPath={props.currentPath}
        sidebarCollapsible="offcanvas"
        groups={docsSidebarGroups(groups, props.sidebarParents, searchHref).map(
          ({ label, items }) => ({
            label: () => label,
            items: items.map(({ label, badge, children, ...item }) => ({
              ...item,
              label: () => label,
              ...(badge === undefined ? {} : { badge: () => badge }),
              ...(children && {
                children: children.map(({ href, label, badge }) => ({
                  href,
                  label: () => label,
                  ...(badge === undefined ? {} : { badge: () => badge }),
                })),
              }),
            })),
          }),
        )}
        sidebarHeader={
          <a href={brand.href} aria-label={brand.label}>
            <AppBrand
              label={brand.label}
              icon={Blocks}
              {...(brand.imageSrc ? { imageSrc: brand.imageSrc } : {})}
              subtitle={brand.subtitle ?? ""}
              variant="sidebar"
            />
          </a>
        }
        headerActions={
          <>
            {repository && (
              <a
                href={repository.href}
                target="_blank"
                rel="noreferrer"
                className="text-muted-foreground hover:text-foreground hidden items-center gap-1.5 text-sm lg:flex"
              >
                {repository.label}
                <ExternalLink size={14} />
              </a>
            )}
            <SearchMenu
              locale={locale}
              query={query}
              title={searchLabel}
              placeholder={`${searchLabel}...`}
              inputPlaceholder={searchLabel}
              emptyMessage={searchEmpty}
              enableShortcut={enableShortcut}
              shouldFilter={false}
              {...docsSearchResults(
                groups,
                query,
                queries?.searchIndex,
                props.remoteSearch,
                searchHref,
                queries?.fallback,
              )}
              onOpenChange={(open) => {
                if (open) send(DocsMessage.Opened());
              }}
              onCloseComplete={() => send(DocsMessage.Closed())}
              onQueryChange={(query) =>
                send(DocsMessage.QueryChanged({ query }))
              }
              onSelect={({ id }) => {
                send(DocsMessage.Selected({ href: id }));
                if (onSelect) onSelect(id);
                else window.location.assign(id);
              }}
            />
            {headerActions}
          </>
        }
      >
        <div id={contentId} tabIndex={-1} className="min-w-0 scroll-mt-20">
          {children}
        </div>
      </SidebarLayout>
    </>
  );
};

export const DocsArticle = ({
  title,
  description,
  headings,
  tocLabel,
  children,
}: typeof DocsArticleProps.Type & { children: ReactNode }) => {
  const toc = (
    <ol className={articleClasses.tocList}>
      {headings.map(({ id, title, depth }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            className={`${articleClasses.tocLink} ${articleClasses.tocLinkLevel[depth]}`}
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <div className={articleClasses.container}>
      <div className={articleClasses.grid}>
        <article className="min-w-0">
          <header className="mb-8 space-y-3">
            <h1 className={markdownTitleClass}>{title}</h1>
            {description && (
              <p className="text-muted-foreground max-w-2xl leading-7">
                {description}
              </p>
            )}
          </header>
          {headings.length > 0 && (
            <details className={articleClasses.inlineToc}>
              <summary className={articleClasses.tocTrigger}>
                <span>{tocLabel}</span>
                <ChevronDown
                  aria-hidden="true"
                  size={16}
                  className={articleClasses.tocChevron}
                />
              </summary>
              <nav aria-label={tocLabel} className={articleClasses.tocPanel}>
                {toc}
              </nav>
            </details>
          )}
          {children}
        </article>
        {headings.length > 0 && (
          <nav aria-label={tocLabel} className={articleClasses.sidebarToc}>
            <p className="mb-3 text-sm font-semibold">{tocLabel}</p>
            {toc}
          </nav>
        )}
      </div>
    </div>
  );
};
