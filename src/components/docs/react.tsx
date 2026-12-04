import type { ReactNode } from "react";
import { Blocks, ChevronDown, ExternalLink } from "lucide-react";
import { AppBrand } from "@/components/ui/app-brand";
import { SearchMenu } from "@/components/ui/search-menu";
import { SidebarLayout } from "@/components/ui/sidebar-layout";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import { useId } from "react";
import { docsArticleClasses as articleClasses } from "./classes";
import { DocsMessage, DocsSearchModel, docsSearchGroups } from "./index";
import type { DocsArticleProps, DocsLayoutProps } from "./schema";

export const DocsLayout = ({
  children,
  headerActions,
  onSelect,
  ...props
}: typeof DocsLayoutProps.Type & {
  children: ReactNode;
  headerActions?: ReactNode;
  onSelect?: (href: string) => void;
}) => {
  const { model: query, send } = useModel(DocsSearchModel, {});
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
        groups={groups.map(({ label, items }) => ({
          label: () => label,
          items: items.map(({ label, badge, ...item }) => ({
            ...item,
            label: () => label,
            ...(badge === undefined ? {} : { badge: () => badge }),
          })),
        }))}
        sidebarHeader={
          <a href={brand.href} aria-label={brand.label}>
            <AppBrand
              label={brand.label}
              icon={Blocks}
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
              placeholder={searchLabel}
              inputPlaceholder={searchLabel}
              emptyMessage={searchEmpty}
              enableShortcut={enableShortcut}
              shouldFilter={false}
              groups={docsSearchGroups(groups, query)}
              onOpenChange={(open) => {
                if (!open) send(DocsMessage.Closed());
              }}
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
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {title}
            </h1>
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
