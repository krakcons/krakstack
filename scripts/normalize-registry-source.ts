import { posix } from "node:path";
import { Schema } from "effect";

const RegistryRecord = Schema.Record(Schema.String, Schema.Unknown);
const decodeItem = Schema.decodeSync(Schema.fromJsonString(RegistryRecord));
const decodeFiles = Schema.decodeUnknownSync(Schema.Array(RegistryRecord));
const isString = Schema.is(Schema.String);

// Anti-slop is a source-repository plugin, not a dependency of installed items.
// Keep its source suppressions out of consumers with different lint toolchains.
const sourceLintDirective =
  /^[ \t]*\/\/ oxlint-(?:disable(?:-next-line)?|enable) anti-slop\/[\w-]+(?:, ?anti-slop\/[\w-]+)*[ \t]*\r?\n/gm;

// shadcn can prefer an unrelated react.tsx over the intended react.ts.
const adapterImport = 'from "@/lib/effect-ui-adapter/react"';
const registryAdapterImport = 'from "@/lib/effect-ui-adapter/react.ts"';

// Source renderers live one level deeper than their established install
// targets. Rebase module specifiers without changing those targets.
const rebaseRendererImports = (
  path: unknown,
  target: unknown,
  content: string,
) => {
  if (!isString(path) || !isString(target)) return content;
  const renderer = /\/(react|html)\/index\.(tsx?)$/.exec(path);
  if (!renderer || posix.basename(target) !== `${renderer[1]}.${renderer[2]}`)
    return content;

  const sourceDirectory = posix.dirname(path);
  return content.replace(
    /(\b(?:from\s+|import\s*(?:\(\s*)?))(["'])(\.{1,2}\/[^"'\n]+)\2/g,
    (_match, prefix: string, quote: string, specifier: string) => {
      const relative = posix.relative(
        posix.dirname(sourceDirectory),
        posix.join(sourceDirectory, specifier),
      );
      const next = relative.startsWith(".") ? relative : `./${relative}`;
      return `${prefix}${quote}${next}${quote}`;
    },
  );
};

for await (const path of new Bun.Glob("public/r/*.json").scan(".")) {
  const item = decodeItem(await Bun.file(path).text());
  if (!item.files) continue;
  const files = decodeFiles(item.files).map((file) => {
    if (!isString(file.content)) return file;
    return {
      ...file,
      content: rebaseRendererImports(file.path, file.target, file.content)
        .replace(sourceLintDirective, "")
        .replaceAll(adapterImport, registryAdapterImport),
    };
  });
  await Bun.write(path, JSON.stringify({ ...item, files }, null, 2) + "\n");
}
