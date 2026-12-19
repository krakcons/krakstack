import { Effect, Schema, SchemaTransformation } from "effect";
import { Route } from "effect/ui";
import { SortParam, SortParamsFromString } from "@/components/view-button/schema";
import { ListQuery } from "@/lib/query";
import { DocsLocale } from "@/services/docs/schema";

const params = { locale: DocsLocale };

const decodeLegacySort = Schema.decodeEffect(
  Schema.fromJsonString(Schema.Array(SortParam)),
);
const decodeSort = Schema.decodeEffect(SortParamsFromString);
const encodeSort = Schema.encodeEffect(SortParamsFromString);
const docsSearch = {
  ...ListQuery.fields,
  sort: Schema.optional(
    Schema.String.pipe(
      Schema.decodeTo(
        Schema.toType(SortParamsFromString),
        SchemaTransformation.transformEffect({
          // TanStack Router serialized DataTable sorts as JSON arrays.
          decode: (value) =>
            (value.trimStart().startsWith("[")
              ? decodeLegacySort(value).pipe(
                  Effect.catch(() => decodeSort(value)),
                )
              : decodeSort(value)
            ).pipe(Effect.mapError((error) => error.issue)),
          encode: (value) =>
            encodeSort(value).pipe(Effect.mapError((error) => error.issue)),
        }),
      ),
    ),
  ),
};

export const SiteRoute = Route.union({
  Home: Route.make("/:locale/", { params }),
  Brand: Route.make("/:locale/brand", { params }),
  Docs: Route.make("/:locale/docs", { params, search: docsSearch }),
  Article: Route.make("/:locale/docs/*", { params, search: docsSearch }),
  NotFound: Route.make("/:locale/*", { params }),
});

export type SiteRoute = typeof SiteRoute.Type;
export const docsRequest = (route: SiteRoute) => {
  if (route._tag === "Docs") return { locale: route.params.locale };
  if (route._tag === "Article")
    return { locale: route.params.locale, slug: route.params["*"] };
};

export const routeLocale = (route: SiteRoute) => route.params.locale;
