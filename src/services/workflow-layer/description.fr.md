---
slug: workflow-layer
locale: fr
title: "Moteur de workflows"
description: "Exemples de workflows durables avec runners uniques simples ou runners HTTP recommandés."
order: 71
section: "services"
createdAt: "2026-08-12T00:00:00.000Z"
updatedAt: "2026-12-03"
install:
  registryItem: workflow-layer
---

# Moteur de workflows

Installe le moteur partagé dans `src/services/workflow.ts`. Associez-le à un
runner et à un client PostgreSQL Effect SQL au point d'entrée de l'application.
Configurez `DATABASE_URL` avant de démarrer l'application.

Si vous avez installé une version précédente, déplacez la configuration du
runner et de la base de données vers le point d'entrée, comme ci-dessous. Vous
pouvez supprimer `services/database.ts` de votre application lorsqu'il n'est
plus importé.

## Exemples de workflows

Définissez un workflow versionné et une activité durable dans `src/services/example/workflows.ts` :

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

`ExampleSchema` et `ExamplePersistenceError` sont des schémas Effect sérialisables ;
`Examples` est votre service métier. Transmettez les identifiants d'acteur validés par l'API.
Réutilisez `requestId` pour retenter la même opération ; les effets externes doivent supporter le rejeu.

Enregistrez l'implémentation avec la layer `engineLayer` configurée dans
[Runners](#runners) :

```ts
import { Layer } from "effect";

import { Examples } from "@/services/example/service";
import { examplesWorkflowLayer } from "@/services/example/workflows";

export const workflowsLayer = examplesWorkflowLayer.pipe(
  Layer.provide(Examples.layer),
  Layer.provide(engineLayer),
);
```

Initialisez cette layer avant les requêtes. Partagez le `memoMap` du runtime avec
les handlers HTTP, libérez les deux à l'arrêt et gardez les interruptions récupérables.

## Runners

Les deux options conservent l'état durable des workflows dans PostgreSQL.
Choisissez le runner au point d'entrée de l'application.

### Single (Simple)

Un processus, sans écoute RPC. Utilisez cette configuration
en développement local isolé ou sans chevauchement entre exécuteurs au déploiement.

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

Un réplica souhaité ne suffit pas : une mise à jour progressive peut faire
coexister les anciens et nouveaux Pods.

### HTTP (Recommandé)

Utilisez des runners HTTP pour les mises à jour progressives en production ou
plusieurs réplicas. Ils se coordonnent via SQL partagé et communiquent en HTTP privé.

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

- KrakStack injecte `POD_IP`. Ajoutez le port TCP privé `workflow-rpc` (`34431`,
  exposition `pod`) au premier conteneur du groupe. Autorisez le trafic entre Pods sur ce port.
- Les réplicas partagent le stockage ; les applications et environnements indépendants doivent l'isoler.
- Un processus qui soumet sans exécuter peut utiliser
  `BunClusterHttp.layer({ transport: "http", storage: "sql", clientOnly: true })` ;
  des runners HTTP actifs restent nécessaires.

**Changement de type de runner :** arrêtez tous les anciens exécuteurs avant de
démarrer le nouveau type, y compris lors d'un retour arrière. Ne mélangez jamais
runners Single et HTTP sur un stockage partagé et ne connectez pas un SingleRunner
local au stockage de production.
