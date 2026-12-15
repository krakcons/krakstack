import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect } from "effect";
import { writeDocsItems } from "@/services/docs/registry";
import { loadRegistryDocsPages } from "./collect-docs";

BunRuntime.runMain(
  Effect.gen(function* () {
    const pages = yield* loadRegistryDocsPages;
    yield* writeDocsItems("public/content", pages);
    yield* Effect.log(
      `Published ${pages.length} localized registry Markdown files.`,
    );
  }).pipe(Effect.provide(BunServices.layer)),
);
