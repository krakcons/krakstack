import { ExampleApiClient } from "../../../../api-client";

export const examplesKey = (scopeKey: string) => [["examples", scopeKey]];
export const allExamplesAtom = (scopeKey: string) =>
  ExampleApiClient.query("examples", "listExamples", {
    reactivityKeys: examplesKey(scopeKey),
  });
export const createExampleAtom = ExampleApiClient.mutation(
  "examples",
  "createExample",
);
export const updateExampleAtom = ExampleApiClient.mutation(
  "examples",
  "updateExample",
);
export const deleteExampleAtom = ExampleApiClient.mutation(
  "examples",
  "deleteExample",
);
