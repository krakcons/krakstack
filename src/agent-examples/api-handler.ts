import { Layer } from "effect";
import { HttpApiBuilder, HttpApiScalar } from "effect/http-api";

import { ExampleApi } from "./api";
import { examplesHandler } from "./services/example/api.builder";

export const exampleApiDocsLayer = HttpApiScalar.layer(ExampleApi, {
  path: "/api/docs",
});

// Provide the host's auth and Examples service layers before mounting the API.
export const exampleApiLayer = Layer.merge(
  HttpApiBuilder.layer(ExampleApi, {
    openapiPath: "/api/openapi.json",
  }).pipe(Layer.provide(examplesHandler)),
  exampleApiDocsLayer,
);
