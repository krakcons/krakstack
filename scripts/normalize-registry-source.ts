import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem, Path, Schema } from "effect";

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

// Assets lives under the service's client directory in this repository, but
// source installs retain their existing paths in the consuming app.
const assetsInstallPath = (source: string) =>
  source
    .replace(/^src\/services\/assets\/client\/components\//, "components/")
    .replace(/^src\/services\/assets\/client\/react\//, "services/assets/")
    .replace(/^src\/services\/assets\/(?:client\/)?/, "services/assets/")
    .replace(/\/(react|html)\/index(\.tsx?)?$/, "/$1$2");

// Source renderers live one level deeper than their established install
// targets. Rebase module specifiers without changing those targets.
const rebaseRendererImports = (
  posix: Path.Path,
  path: unknown,
  target: unknown,
  content: string,
) => {
  if (!isString(path) || !isString(target)) return content;
  const assets = path.startsWith("src/services/assets/");
  const renderer = /\/(react|html)\/index\.(tsx?)$/.exec(path);
  if (
    !assets &&
    (!renderer || posix.basename(target) !== `${renderer[1]}.${renderer[2]}`)
  )
    return content;

  const sourceDirectory = posix.dirname(path);
  return content.replace(
    /(\b(?:from\s+|import\s*(?:\(\s*)?))(["'])(\.{1,2}\/[^"'\n]+)\2/g,
    (_match, prefix: string, quote: string, specifier: string) => {
      const sourceImport = posix.join(sourceDirectory, specifier);
      const relative = assets
        ? posix.relative(posix.dirname(target), assetsInstallPath(sourceImport))
        : posix.relative(posix.dirname(sourceDirectory), sourceImport);
      const next = relative.startsWith(".") ? relative : `./${relative}`;
      return `${prefix}${quote}${next}${quote}`;
    },
  );
};

const normalizeRegistrySource = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const posix = yield* Path.Path;
  const paths = yield* fs.glob(["public/r/*.json", "!public/r/*.json/"]);
  for (const path of paths) {
    const item = decodeItem(yield* fs.readFileString(path));
    if (!item.files) continue;
    const files = decodeFiles(item.files).map((file) => {
      if (!isString(file.content)) return file;
      return {
        ...file,
        content: rebaseRendererImports(
          posix,
          file.path,
          file.target,
          file.content,
        )
          .replace(sourceLintDirective, "")
          .replaceAll(adapterImport, registryAdapterImport),
      };
    });
    yield* fs.writeFileString(
      path,
      JSON.stringify({ ...item, files }, null, 2) + "\n",
    );
  }
});

BunRuntime.runMain(
  normalizeRegistrySource.pipe(
    Effect.provide(Path.layer),
    Effect.provide(BunServices.layer),
  ),
);
