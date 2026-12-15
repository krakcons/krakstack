import { createServer } from "node:http";
import {
  NodeHttpServer,
  NodeRuntime,
  NodeServices,
} from "@effect/platform-node";
import { Effect } from "effect";
import { serveSite } from "./server.shared.ts";

// NodeHttpServer adapts a Node HTTP server supplied by the host.
NodeRuntime.runMain(
  serveSite((port) => NodeHttpServer.make(() => createServer(), { port })).pipe(
    Effect.provide(NodeServices.layer),
  ),
);
