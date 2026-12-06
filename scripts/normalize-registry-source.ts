import { Schema } from "effect";

const RegistryRecord = Schema.Record(Schema.String, Schema.Unknown);
const decodeItem = Schema.decodeSync(Schema.fromJsonString(RegistryRecord));
const decodeFiles = Schema.decodeUnknownSync(Schema.Array(RegistryRecord));

// Anti-slop is a source-repository plugin, not a dependency of installed items.
// Keep its source suppressions out of consumers with different lint toolchains.
const sourceLintDirective =
  /^[ \t]*\/\/ oxlint-(?:disable(?:-next-line)?|enable) anti-slop\/[\w-]+(?:, ?anti-slop\/[\w-]+)*[ \t]*\r?\n/gm;

// shadcn can prefer an unrelated react.tsx over the intended react.ts.
const adapterImport = 'from "@/lib/effect-ui-adapter/react"';
const registryAdapterImport = 'from "@/lib/effect-ui-adapter/react.ts"';

for await (const path of new Bun.Glob("public/r/*.json").scan(".")) {
  const item = decodeItem(await Bun.file(path).text());
  if (!item.files) continue;
  const files = decodeFiles(item.files).map((file) => {
    if (!Schema.is(Schema.String)(file.content)) return file;
    return {
      ...file,
      content: file.content
        .replace(sourceLintDirective, "")
        .replaceAll(adapterImport, registryAdapterImport),
    };
  });
  await Bun.write(path, JSON.stringify({ ...item, files }, null, 2) + "\n");
}
