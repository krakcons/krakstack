import { Schema } from "effect";
import { createServerFn } from "@tanstack/react-start";
import { Docs } from "@/services/docs";
import { DocsRequest } from "@/services/docs/schema";
import { docsRuntime } from "./runtime.server";
import { renderAssetsDocs } from "./assets.server";

export const loadDocs = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(DocsRequest))
  .handler(async ({ data }) => {
    const result = await docsRuntime.runPromise(
      Docs.use((docs) => docs.document(data.locale, data.slug)),
    );
    const { page } = result;
    return {
      ...result,
      page: page?.slug === "assets" ? renderAssetsDocs(page) : page,
    };
  });
