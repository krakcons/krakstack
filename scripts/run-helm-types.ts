import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Effect } from "effect";
import { Command, Flag } from "effect/cli";
import { generateHelmTypes, runCommand } from "./generate-helm-types";

const command = Command.make(
  "helm-types",
  {
    check: Flag.Boolean("check").pipe(
      Flag.withDescription("Check for drift without writing files."),
      Flag.withDefault(false),
    ),
  },
  ({ check }) =>
    generateHelmTypes({
      check,
      // Keep repository formatting at the CLI boundary, not in the generator.
      format: (path, source) =>
        runCommand(["bun", "fmt", `--stdin-filepath=${path}`], source),
    }),
);

NodeRuntime.runMain(
  Command.run(command, { version: "0.0.0" }).pipe(
    Effect.provide(NodeServices.layer),
  ),
);
