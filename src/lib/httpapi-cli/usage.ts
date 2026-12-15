import { makeHttpApiCli } from "@/lib/httpapi-cli";
import { Effect } from "effect";

// Provide the application's HttpApiAdapter layer and platform CLI services.
export const runCli = (args: readonly string[]) =>
  Effect.gen(function* () {
    const { run } = yield* makeHttpApiCli();
    yield* run(args);
  });
