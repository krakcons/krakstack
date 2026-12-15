import { BunHttpServer, BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect } from "effect";
import { serveSite } from "./server.shared.ts";

BunRuntime.runMain(
  serveSite((port) => BunHttpServer.make({ port, idleTimeout: 10 })).pipe(
    Effect.provide(BunServices.layer),
  ),
);
