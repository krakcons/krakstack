---
slug: workflow-layer
locale: en
title: "Workflow Engine"
description: "Durable workflow examples with simple single runners or recommended HTTP runners."
order: 71
section: "services"
createdAt: "2026-08-12T00:00:00.000Z"
updatedAt: "2026-12-03"
install:
  registryItem: workflow-layer
---

# Workflow Engine

Installs the shared engine in `src/services/workflow.ts`. Compose it with a
runner and an Effect SQL PostgreSQL client at your application entry point. Set
`DATABASE_URL` before starting the application.

If you installed an earlier version, move the runner and database setup to your
application entry point as shown below. You can delete `services/database.ts`
from your app once nothing else imports it.

## Workflow examples

Define a versioned workflow and durable activity in `src/services/example/workflows.ts`:

```ts
import { Effect, Schema } from "effect";
import { Activity, Workflow } from "effect/workflow";

import { ExamplePersistenceError, ExampleSchema } from "./schema";
import { Examples } from "./service";

export const CreateExampleV1 = Workflow.make("CreateExampleV1", {
  payload: {
    requestId: Schema.String,
    userId: Schema.String,
    name: Schema.NonEmptyString,
    description: Schema.optional(Schema.String),
  },
  success: ExampleSchema,
  error: ExamplePersistenceError,
  idempotencyKey: ({ requestId }) => requestId,
});

export const examplesWorkflowLayer = CreateExampleV1.toLayer(
  ({ userId, name, description }) =>
    Effect.gen(function* () {
      const examples = yield* Examples;
      return yield* Activity.make({
        name: "PersistExampleV1",
        success: ExampleSchema,
        error: ExamplePersistenceError,
        execute: examples.create({ userId, payload: { name, description } }),
      });
    }),
);
```

`ExampleSchema` and `ExamplePersistenceError` are serializable Effect schemas;
`Examples` is your domain service. Pass validated actor identifiers from the API.
Reuse `requestId` when retrying the same operation; external side effects must tolerate replay.

Register the implementation with the configured `engineLayer` shown in
[Runners](#runners):

```ts
import { Layer } from "effect";

import { Examples } from "@/services/example/service";
import { examplesWorkflowLayer } from "@/services/example/workflows";

export const workflowsLayer = examplesWorkflowLayer.pipe(
  Layer.provide(Examples.layer),
  Layer.provide(engineLayer),
);
```

Initialize this layer before accepting requests. Share the runtime's `memoMap`
with HTTP handlers, dispose both on shutdown, and preserve interruptions as recoverable.

## Runners

Both options keep durable workflow state in PostgreSQL. Choose the runner at
your application entry point.

### Single (Simple)

One process, no RPC listener. Use for isolated local
development or a deployment that never overlaps executors.

```ts
import { PgClient } from "@effect/sql-pg";
import { Config, Layer } from "effect";
import { SingleRunner } from "effect/cluster";
import { Digest } from "effect/crypto";

import { workflowEngineLayer } from "@/services/workflow";

const engineLayer = workflowEngineLayer.pipe(
  Layer.provide(SingleRunner.layer({ runnerStorage: "memory" })),
  Layer.provide(PgClient.layerConfig({ url: Config.Redacted("DATABASE_URL") })),
  Layer.provide(Digest.layerWebCrypto),
);
```

One desired replica is not enough: rolling updates can run old and new Pods together.

### HTTP (Recommended)

Use for production rolling updates or multiple replicas. Runners coordinate
through shared SQL storage and communicate directly over private HTTP.

```bash
bun add @effect/platform-bun
```

```ts
import { BunClusterHttp } from "@effect/platform-bun";
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, Option, Schema } from "effect";
import { RunnerAddress } from "effect/cluster";
import { Digest } from "effect/crypto";

import { workflowEngineLayer } from "@/services/workflow";

const runnersLayer = Layer.unwrap(
  Effect.gen(function* () {
    const podIp = yield* Config.schema(Schema.NonEmptyString, "POD_IP");
    const port = 34431;
    return BunClusterHttp.layer({
      transport: "http",
      storage: "sql",
      shardingConfig: {
        runnerAddress: Option.some(RunnerAddress.make(podIp, port)),
        runnerListenAddress: Option.some(RunnerAddress.make("0.0.0.0", port)),
      },
    });
  }),
);

const engineLayer = workflowEngineLayer.pipe(
  Layer.provide(runnersLayer),
  Layer.provide(PgClient.layerConfig({ url: Config.Redacted("DATABASE_URL") })),
  Layer.provide(Digest.layerWebCrypto),
);
```

- KrakStack injects `POD_IP`. Add private TCP port `workflow-rpc` (`34431`, exposure
  `pod`) to the group's first container. Allow Pod-to-Pod traffic on this port.
- Replicas share workflow storage; independent applications and environments must isolate it.
- A submission-only process can use
  `BunClusterHttp.layer({ transport: "http", storage: "sql", clientOnly: true })`;
  it still needs active HTTP runners.

**Switching runner types:** stop all old executors before starting the new type,
including during rollback. Never mix Single and HTTP runners on shared storage
or connect a local SingleRunner to production storage.
