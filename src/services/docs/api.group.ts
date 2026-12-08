import { Schema } from "effect";
import {
  HttpApi,
  HttpApiEndpoint,
  HttpApiError,
  HttpApiGroup,
} from "effect/http-api";
import {
  DocsDocumentSchema,
  DocsLink,
  DocsLocale,
  DocsRequest,
} from "./schema";
export {
  DocsLink,
  DocsLocale,
  DocsPageSchema,
  DocsRequest,
  DocsSlug,
} from "./schema";

export const DocsApiGroup = HttpApiGroup.make("docs").add(
  HttpApiEndpoint.get("document", "/docs/document", {
    query: DocsRequest,
    success: DocsDocumentSchema,
    error: HttpApiError.InternalServerError,
  }),
  HttpApiEndpoint.get("navigation", "/docs/navigation", {
    query: Schema.Struct({ locale: DocsLocale }),
    success: Schema.Array(DocsLink),
    error: HttpApiError.InternalServerError,
  }),
  HttpApiEndpoint.get("search", "/docs/search", {
    query: Schema.Struct({
      locale: DocsLocale,
      q: Schema.NonEmptyString.check(Schema.isMaxLength(200)),
    }),
    success: Schema.Array(DocsLink),
    error: HttpApiError.InternalServerError,
  }),
);

export const DocsApi = HttpApi.make("DocsApi").add(DocsApiGroup).prefix("/api");
