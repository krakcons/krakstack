import { Effect } from "effect";
import {
  HttpMiddleware,
  HttpServer,
  HttpServerResponse,
  type HttpRouter,
} from "effect/http";
import {
  HttpApiError,
  type HttpApiBuilder,
  type HttpApiGroup,
} from "effect/http-api";
import type { DocsApiGroup } from "./api.group";
import type { Docs } from "./index";
import { DocsSearchIndexSchema } from "./schema";

const internalError = () => new HttpApiError.InternalServerError({});

export const makeDocsApiHandlers =
  (docsService: Effect.Effect<Docs["Service"], never, Docs>) =>
  <const Prefix extends HttpRouter.PathInput>(
    handlers: HttpApiBuilder.Handlers.FromGroup<
      HttpApiGroup.AddPrefix<typeof DocsApiGroup, Prefix>
    >,
  ) =>
    Effect.map(docsService, (docs) =>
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
