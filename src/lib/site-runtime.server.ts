import { Effect, FileSystem, Layer, ManagedRuntime, Path } from "effect";
import { Docs } from "@/services/docs";

const docsLayer = Docs.layer({
  contentDir: import.meta.env.PROD ? "dist/client/content" : "public/content",
  cache: import.meta.env.PROD,
});

const makeDocsRuntime = (
  platform: Layer.Layer<FileSystem.FileSystem | Path.Path>,
) => ManagedRuntime.make(docsLayer.pipe(Layer.provide(platform)));

let active: ReturnType<typeof makeDocsRuntime> | undefined;

export const installSiteRuntime = (
  platform: Layer.Layer<FileSystem.FileSystem | Path.Path>,
) => {
  if (active) throw new Error("The site runtime is already installed");
  const runtime = makeDocsRuntime(platform);
  active = runtime;
  return () => runtime.dispose();
};

export const ensureViteSiteRuntime = (
  platform: Layer.Layer<FileSystem.FileSystem | Path.Path>,
) => {
  // Vite can reload the server entry while this module stays loaded.
  active ??= makeDocsRuntime(platform);
};

export const runDocs = <A, E>(effect: Effect.Effect<A, E, Docs>) => {
  if (!active) throw new Error("The site host must install its Docs runtime");
  return active.runPromise(effect);
};
