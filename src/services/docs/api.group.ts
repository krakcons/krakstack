import { Schema } from "effect";
import {
  HttpApi,
  HttpApiEndpoint,
  HttpApiError,
  HttpApiGroup,
  OpenApi,
} from "effect/http-api";
import {
  DocsDocumentSchema,
  DocsLink,
  DocsLocale,
  DocsRequest,
  DocsSearchIndexSchema,
} from "./schema";
export {
  DocsLink,
  DocsLocale,
  DocsPageSchema,
  DocsRequest,
  DocsSlug,
} from "./schema";

export const DocsApiGroup = HttpApiGroup.make("docs")
  .annotate(OpenApi.Title, "Docs")
  .annotate(
    OpenApi.Description,
    "Read localized documentation compiled from Markdown. Fetch an article, list navigation links, or search published content.",
  )
  .add(
    HttpApiEndpoint.get("document", "/docs/document", {
      query: DocsRequest,
      success: DocsDocumentSchema,
      error: HttpApiError.InternalServerError,
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Get a documentation page",
        description:
          "Omit the slug to fetch the introduction. The response includes navigation links and the article's rendered HTML. Unknown slugs return HTTP 200 with `page: null`; legacy slugs return the article with a `redirectTo` URL rather than issuing an HTTP redirect.",
      }),
    ),
    HttpApiEndpoint.get("navigation", "/docs/navigation", {
      query: Schema.Struct({ locale: DocsLocale }),
      success: Schema.Array(DocsLink),
      error: HttpApiError.InternalServerError,
    }).annotateMerge(
      OpenApi.annotations({
        summary: "List documentation navigation",
        description:
          "Returns the ordered article links for the requested locale, including their section and canonical path, without article bodies.",
      }),
    ),
    HttpApiEndpoint.get("searchIndex", "/docs/search-index", {
      query: Schema.Struct({ locale: DocsLocale }),
      success: DocsSearchIndexSchema,
      error: HttpApiError.InternalServerError,
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Load the documentation search index",
        description:
          "Returns localized links and normalized plain text for client-side search.",
      }),
    ),
    HttpApiEndpoint.get("search", "/docs/search", {
      query: Schema.Struct({
        locale: DocsLocale,
        q: Schema.NonEmptyString.check(Schema.isMaxLength(200)).annotate({
          description: "Search terms, up to 200 characters.",
        }),
      }),
      success: Schema.Array(DocsLink),
      error: HttpApiError.InternalServerError,
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Search documentation",
        description:
          "Searches titles and article text in the requested locale. Returns matching links without article bodies, or an empty array when nothing matches.",
      }),
    ),
  );

export const DocsApi = HttpApi.make("DocsApi").add(DocsApiGroup).prefix("/api");
