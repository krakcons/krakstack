import { NodeFileSystem } from "@effect/platform-node";
import { Docs } from "@krak-stack/registry/docs";
import { Effect, Layer } from "effect";

const docsLayer = Docs.layer({ contentDir: "public/content" }).pipe(
  Layer.provide(NodeFileSystem.layer),
);

export const readGuide = Docs.use((docs) =>
  docs.document("en", "introduction"),
).pipe(Effect.provide(docsLayer));
