import { NodeFileSystem } from "@effect/platform-node";
import { Layer, ManagedRuntime } from "effect";
import { Docs } from "@/services/docs";

export const docsServiceLayer = Docs.layer({
  contentDir: import.meta.env.PROD ? "dist/client/content" : "public/content",
  cache: import.meta.env.PROD,
}).pipe(Layer.provide(NodeFileSystem.layer));

export const docsRuntime = ManagedRuntime.make(docsServiceLayer);
