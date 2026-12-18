import { Effect } from "effect";
import { HttpApiError } from "effect/http-api";
import type { Docs } from "../index";
import { DocsDocument } from "./index";

export const makeDocsDocumentQueryLayer = (
  docsService: Effect.Effect<Docs["Service"], never, Docs>,
) =>
  DocsDocument.toLayer(({ locale, slug }) =>
    docsService.pipe(
      Effect.flatMap((docs) => docs.document(locale, slug)),
      Effect.mapError(() => new HttpApiError.InternalServerError()),
    ),
  );
