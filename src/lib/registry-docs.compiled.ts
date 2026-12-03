import { Schema } from "effect";
import { DocsPageSchema } from "@krak-stack/registry/docs";
import {
  indexToRegistryDocsPages,
  RegistryDocsIndex,
} from "./registry-docs.schema";

const indexes = import.meta.glob<unknown>("/tmp/registry-docs/index.json", {
  eager: true,
  import: "default",
});
const pages = import.meta.glob<unknown>("/tmp/registry-docs/pages/*/*.json", {
  import: "default",
});

export const compiledRegistryDocsPages = indexToRegistryDocsPages(
  Schema.decodeUnknownSync(RegistryDocsIndex)(
    indexes["/tmp/registry-docs/index.json"],
  ),
);

export const loadCompiledRegistryDocsPage = async (
  slug: string,
  locale: string,
) => {
  const load = pages[`/tmp/registry-docs/pages/${locale}/${slug}.json`];
  return load
    ? Schema.decodeUnknownSync(DocsPageSchema)(await load())
    : undefined;
};
