import { HttpApi, OpenApi } from "effect/http-api";

import { ExamplesApiGroup } from "./services/example/api.group";

export const ExampleApi = HttpApi.make("ExampleApi")
  .annotateMerge(
    OpenApi.annotations({
      title: "Example API",
      version: "1.0.0",
      description: "API for the example application",
    }),
  )
  .add(ExamplesApiGroup)
  .prefix("/api");
