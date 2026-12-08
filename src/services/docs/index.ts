import { Context, Effect, FileSystem, Layer, Schema } from "effect";
import {
  HttpApiBuilder,
  HttpApiError,
  type HttpApiGroup,
} from "effect/http-api";
import type { HttpRouter } from "effect/http";
import { join } from "node:path";
import { compilePage, type CompiledPage } from "./markdown.server";
import { DocsApi, DocsApiGroup } from "./api.group";
import { DocsDocument } from "./client";
import { DocsLocale, DocsSlug, type DocsLink } from "./schema";

type Locale = typeof DocsLocale.Type;
type Page = CompiledPage & DocsLink & { locale: Locale; rawPath: string };
export type DocsPage = Omit<Page, "searchText">;
const normalize = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
const toLink = ({
  slug,
  path,
  title,
  description,
  section,
  icon,
  order,
}: Page): DocsLink => ({
  slug,
  path,
  title,
  description,
  section,
  order,
  ...(icon === undefined ? {} : { icon }),
});
const toPage = ({ searchText: _search, ...page }: Page): DocsPage => page;

const load = (fs: FileSystem.FileSystem, contentDir: string) =>
  Effect.gen(function* () {
    const entries = yield* fs.readDirectory(contentDir, { recursive: true });
    const pages = yield* Effect.forEach(
      entries.filter((entry) =>
        /^(?:_registry\/)?(?:en|fr)\/.+\.md$/.test(entry),
      ),
      (entry) =>
        Effect.gen(function* () {
          const file = join(contentDir, entry);
          const info = yield* fs.lstat(file);
          if (info.type !== "File") return;
          const text = yield* fs.readFileString(file);
          return yield* Effect.try(() => {
            const relative = entry.replace(/^_registry\//, "");
            const locale = Schema.decodeUnknownSync(DocsLocale)(
              relative.slice(0, 2),
            );
            const slug = Schema.decodeUnknownSync(DocsSlug)(
              relative.slice(3, -3),
            );
            return {
              ...compilePage(file, text),
              slug,
              locale,
              path: slug === "introduction" ? "/docs" : `/docs/${slug}`,
              rawPath: `/content/${entry}`,
            } satisfies Page;
          });
        }),
      { concurrency: 16 },
    );
    return yield* Effect.try(() =>
      Object.fromEntries(
        DocsLocale.literals.map((locale) => {
          const localized = pages
            .filter((page) => page !== undefined)
            .filter((page) => page.locale === locale)
            .sort(
              (a, b) =>
                a.order - b.order || a.title.localeCompare(b.title, locale),
            );
          const routes = new Map<string, Page>();
          for (const page of localized) {
            for (const slug of [page.slug, ...(page.legacySlugs ?? [])]) {
              if (routes.has(slug))
                throw new Error(`Duplicate docs route: ${locale}/${slug}`);
              routes.set(slug, page);
            }
          }
          return [
            locale,
            {
              routes,
              links: localized.map(toLink),
              search: localized.map((page) => ({
                link: toLink(page),
                title: normalize(page.title),
                text: normalize(
                  `${page.title} ${page.description} ${page.searchText}`,
                ),
              })),
            },
          ] as const;
        }),
      ),
    );
  });

const make = ({
  contentDir,
  cache = true,
  href = (path) => path,
}: {
  contentDir: string;
  cache?: boolean;
  href?: (path: string, locale: Locale) => string;
}) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const build = load(fs, contentDir);
    const index = cache ? yield* Effect.cached(build) : build;
    const localize = <A extends DocsLink>(link: A, locale: Locale): A => ({
      ...link,
      path: href(link.path, locale),
    });
    const linksFor = (links: readonly DocsLink[], locale: Locale) =>
      links.map((link) => localize(link, locale));
    return {
      document: (locale: Locale, slug?: string) =>
        Effect.map(index, (data) => {
          const found = data[locale]?.routes.get(slug ?? "introduction");
          const page = found ? localize(toPage(found), locale) : undefined;
          return {
            page,
            links: linksFor(data[locale]?.links ?? [], locale),
            ...(page &&
              slug !== undefined &&
              (slug !== page.slug || page.slug === "introduction") && {
                redirectTo: page.path,
              }),
          };
        }),
      navigation: (locale: Locale) =>
        Effect.map(index, (data) =>
          linksFor(data[locale]?.links ?? [], locale),
        ),
      search: (locale: Locale, query: string) =>
        Effect.map(index, (data) => {
          const normalized = normalize(query.trim());
          if (!normalized) return [];
          const terms = normalized.split(/\s+/);
          return (data[locale]?.search ?? [])
            .filter(({ text }) => terms.every((term) => text.includes(term)))
            .sort((a, b) => {
              const rank = (entry: typeof a) =>
                entry.title.startsWith(normalized)
                  ? 2
                  : entry.title.includes(normalized)
                    ? 1
                    : 0;
              return rank(b) - rank(a);
            })
            .slice(0, 30)
            .map(({ link }) => localize(link, locale));
        }),
    };
  });

const internalError = () => new HttpApiError.InternalServerError({});

export class Docs extends Context.Service<
  Docs,
  Effect.Success<ReturnType<typeof make>>
>()("Docs") {
  static readonly layer = (options: Parameters<typeof make>[0]) =>
    Layer.effect(this, make(options));

  static readonly documentQueryLayer = DocsDocument.toLayer(
    ({ locale, slug }) =>
      Docs.use((docs) => docs.document(locale, slug)).pipe(
        Effect.mapError(() => "unavailable" as const),
      ),
  );

  static readonly apiHandlers = <const Prefix extends HttpRouter.PathInput>(
    handlers: HttpApiBuilder.Handlers.FromGroup<
      HttpApiGroup.AddPrefix<typeof DocsApiGroup, Prefix>
    >,
  ) =>
    Effect.map(Docs, (docs) =>
      handlers
        .handle("document", ({ query }) =>
          docs
            .document(query.locale, query.slug)
            .pipe(Effect.mapError(internalError)),
        )
        .handle("navigation", ({ query }) =>
          docs.navigation(query.locale).pipe(Effect.mapError(internalError)),
        )
        .handle("search", ({ query }) =>
          docs
            .search(query.locale, query.q)
            .pipe(Effect.mapError(internalError)),
        ),
    );

  static readonly apiLayer = () =>
    HttpApiBuilder.layer(DocsApi).pipe(
      Layer.provide(HttpApiBuilder.group(DocsApi, "docs", this.apiHandlers)),
    );
}
