import { Context, Effect, FileSystem, Layer, Path, Schema } from "effect";
import {
  HttpApiBuilder,
  HttpApiError,
  type HttpApiGroup,
} from "effect/http-api";
import {
  HttpMiddleware,
  HttpServer,
  HttpServerResponse,
  type HttpRouter,
} from "effect/http";
import { compilePage, type CompiledPage } from "./markdown.server";
import { DocsApiGroup } from "./api.group";
import { DocsDocument } from "./client";
import {
  DocsLocale,
  DocsSearchIndexSchema,
  DocsSlug,
  type DocsLink,
} from "./schema";
import { normalizeDocsSearch, rankDocsSearch } from "./search";

type Locale = typeof DocsLocale.Type;
type Page = CompiledPage & DocsLink & { locale: Locale; rawPath: string };
export type DocsPage = Omit<Page, "searchText">;
const toLink = ({
  slug,
  path,
  title,
  description,
  section,
  icon,
  order,
  createdAt,
}: Page): DocsLink => {
  const link = { slug, path, title, description, section, order };
  if (icon !== undefined) Object.assign(link, { icon });
  if (createdAt !== undefined) Object.assign(link, { createdAt });
  return link;
};
const toPage = ({ searchText: _search, ...page }: Page): DocsPage => page;

const load = (fs: FileSystem.FileSystem, path: Path.Path, contentDir: string) =>
  Effect.gen(function* () {
    const entries = yield* fs.readDirectory(contentDir, { recursive: true });
    const pages = yield* Effect.forEach(
      entries.filter((entry) =>
        /^(?:_registry\/)?(?:en|fr)\/.+\.md$/.test(entry),
      ),
      (entry) =>
        Effect.gen(function* () {
          const file = path.join(contentDir, entry);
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
                title: normalizeDocsSearch(page.title),
                text: normalizeDocsSearch(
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
    const path = yield* Path.Path;
    const build = load(fs, path, contentDir);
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
        Effect.map(index, (data) =>
          rankDocsSearch(data[locale]?.search ?? [], query).map(({ link }) =>
            localize(link, locale),
          ),
        ),
      searchIndex: ({ locale }: { locale: Locale }) =>
        Effect.map(index, (data) =>
          (data[locale]?.search ?? []).map((entry) => ({
            ...entry,
            link: localize(entry.link, locale),
          })),
        ),
    };
  });

const internalError = () => new HttpApiError.InternalServerError({});

export class Docs extends Context.Service<
  Docs,
  Effect.Success<ReturnType<typeof make>>
>()("Docs") {
  static readonly layer = (options: Parameters<typeof make>[0]) =>
    Layer.effect(this, make(options)).pipe(Layer.provide(Path.layer));

  static readonly documentQueryLayer = DocsDocument.toLayer(
    ({ locale, slug }) =>
      Docs.use((docs) => docs.document(locale, slug)).pipe(
        Effect.mapError(() => new HttpApiError.InternalServerError()),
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
        .handle("searchIndex", ({ query }) =>
          docs.searchIndex(query).pipe(
            Effect.flatMap((entries) =>
              HttpServerResponse.schemaJson(DocsSearchIndexSchema)(entries, {
                headers: { "cache-control": "public, max-age=300" },
              }),
            ),
            Effect.mapError(internalError),
            HttpMiddleware.compression(),
            Effect.provide(HttpServer.layerServices),
          ),
        )
        .handle("search", ({ query }) =>
          docs
            .search(query.locale, query.q)
            .pipe(Effect.mapError(internalError)),
        ),
    );
}
