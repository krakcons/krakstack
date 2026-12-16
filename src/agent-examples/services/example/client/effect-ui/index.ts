import { Layer, Schema } from "effect";
import { UiHttpApi } from "effect/ui";
import { ExampleApi } from "../../../../api";
import { ExampleApiClient } from "../../../../api-client";
import { CreateExample } from "../../schema";

const target = {
  api: ExampleApi,
  client: ExampleApiClient,
  group: "examples",
} as const;

export const ExampleScope = Schema.Struct({
  scopeKey: Schema.NonEmptyString,
}).annotate({ identifier: "ExampleClientScope" });

export class ListExamples extends UiHttpApi.QueryService<ListExamples>()(
  "Example/List",
  {
    ...target,
    endpoint: "listExamples",
    args: ExampleScope,
    request: () => ({}),
    staleTime: 0,
  },
) {}

export class SaveExample extends UiHttpApi.CommandService<SaveExample>()(
  "Example/Save",
  {
    ...target,
    endpoint: "createExample",
    args: ExampleScope.mapFields((fields) => ({
      ...fields,
      payload: CreateExample,
    })).annotate({ identifier: "SaveExampleArgs" }),
    request: ({ payload }) => ({ payload }),
    invalidates: ({ scopeKey }) => [ListExamples.entry({ scopeKey })],
  },
) {}

export const examplesBrowserLayer = (baseUrl?: string) =>
  Layer.mergeAll(ListExamples.layer, SaveExample.layer).pipe(
    Layer.provide(ExampleApiClient.layer(baseUrl)),
  );
