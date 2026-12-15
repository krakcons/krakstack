---
slug: assets
locale: en
title: "Assets"
description: "Store organization-scoped files, process documents durably, and retrieve relevant passages with the KrakStack assets package."
section: "assets"
order: 18
updatedAt: "2026-12-14"
---

# Assets

## Installation

```sh
bun add @krak-stack/assets @effect/sql-pg@^4.2.0 effect@^4.2.0
```

## Usage

```tsx
// assets.server.ts — configure storage, scanning, and workflows.
import { Assets, AssetsAccess } from "@krak-stack/assets";
import { assetWorkflowsLayer } from "@krak-stack/assets/workflows";
import { ClamAV, ClamAVTransport } from "@krak-stack/registry/clamav";
import { Layer } from "effect";
import { HttpRouter } from "effect/http";
import { connectClamAV, databaseLayer, s3Layer, workflowEngineLayer } from "./infrastructure";

const assetsLayer = Assets.layerWithMalwareScanning.pipe(
  Layer.provide(ClamAV.layer.pipe(
    Layer.provide(Layer.succeed(ClamAVTransport, connectClamAV)),
  )),
  Layer.provide(s3Layer),
  Layer.provide(databaseLayer),
);

const assetsRuntimeLayer = assetWorkflowsLayer.pipe(
  Layer.provideMerge(assetsLayer),
  Layer.provideMerge(workflowEngineLayer),
);

// Mount /api/assets with middleware that provides a verified CurrentActor.
// Default roles: owner and admin have all asset grants; member can list and read.
// In middleware, derive grants with AssetsAccess.permissionsForRoles(verifiedRoles).
export const assetRoutes = Assets.apiLayer().pipe(
  HttpRouter.provideRequest(assetsRuntimeLayer),
);

// Existing Registry project: add Assets grants to matching roles.
// projectAccess is your existing defineProjectAccess(...) result.
const accessWithAssets = projectAccess.merge(AssetsAccess);
// In your auth middleware, set CurrentActor.permissions from:
// accessWithAssets.permissionsForRoles(verifiedRoles)
// Keep the default Assets.apiLayer() shown above.
//
// If role names differ, map them explicitly:
// projectAccess.merge(AssetsAccess, { roles: { librarian: "admin" } });

// Alternative: keep your existing grant names and API-key permissions.
// Pass this mapping to Assets.apiLayer(existingAssetGrants) instead.
const existingAssetGrants = AssetsAccess.fromMatrix({
  list: "courses:asset:read",
  read: "courses:asset:read",
  create: "courses:asset:create",
  update: "courses:asset:update",
  delete: "courses:asset:delete",
});

// assets-client.ts — create one shared runtime for the same-origin API.
import { AssetsClient } from "@krak-stack/assets/client";
import { makeAssetLibraryRuntime } from "@krak-stack/assets/commands";
import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";

const assetsClientLayer = AssetsClient.layer().pipe(
  Layer.provide(FetchHttpClient.layer),
);
export const runtime = makeAssetLibraryRuntime(assetsClientLayer);

// asset-library.tsx — pass access from the active session; keep selection in the form.
// access contains a non-secret scopeKey and the asset permissions for that scope.
import { AssetInput } from "@krak-stack/assets/asset-input/react";
import { AssetTable } from "@krak-stack/assets/asset-table/react";
import type { AssetLibraryAccess } from "@krak-stack/assets/queries";
import { useState } from "react";
import { runtime } from "./assets-client";

export const AssetLibrary = ({ access }: { access: AssetLibraryAccess }) => {
  const [assetId, setAssetId] = useState("");
  return (
    <>
      <AssetInput
        label="Course document"
        kind="document"
        value={assetId}
        onChange={setAssetId}
        runtime={runtime}
        access={access}
      />
      <AssetTable runtime={runtime} access={access} />
    </>
  );
};
```

## Description

`@krak-stack/assets` provides organization-scoped uploads, downloads, deletion, durable document extraction, and searchable passages through one Effect `Assets` service. Originals live in S3; metadata, extracted text, and searchable chunks live in PostgreSQL.

Retrieval is built into `Assets`, not a separate service. Agents search relevant chunks and read selected passages instead of loading an entire document into their context.



The package exports compiled ESM and TypeScript declarations. Install it as a dependency; it is not a shadcn registry item.

## Examples

This example connects a scan-enabled Assets API to a React asset library. The comments show which file each part belongs in. Your application supplies the PostgreSQL layer, durable workflow engine, and authentication.

Assets calls Distilled Cloud S3 directly and does not require Bun. Set `S3_BUCKET` and provide your project's S3 credentials and Effect HTTP client, plus an endpoint for non-AWS storage. The [Assets README](https://github.com/krakcons/krakstack/tree/main/packages/assets#service-wiring) shows how to build `s3Layer` with AWS `fromEnv()` or Cloudflare `R2.layerS3()`. If you're upgrading from the Bun wrapper, keep `S3_BUCKET` and replace `S3Service.layer` with that layer.



The browser’s `access` only controls what the UI shows. The API checks the verified actor and organization on every request. Give each actor and organization a distinct cache scope, and call `runtime.dispose()` when retiring the browser runtime.

**Default permissions** (`Assets.apiLayer()`), rendered by [Access Table](/docs/access-table):

{{assets-access-table}}

These permissions apply within the verified organization. Listing alone does not include file URLs.

`.merge(AssetsAccess)` adds the built-in Assets grants to matching project roles without replacing existing grants or importing new roles. Unmatched roles gain nothing unless explicitly mapped. Use `null` to skip a matching role. Merging role definitions doesn’t update existing API-key grants; use `fromMatrix(...)` if you want Assets to keep checking the grants those keys already have. A custom matrix denies any operation it omits.

For Effect UI HTML, provide `assetLibraryLayer` with the `AssetsClient` layer instead of creating a React runtime. See [Asset Input](/docs/asset-input) and [Asset Table](/docs/asset-table) for both platforms and for use with host-provided `assets` and no HTTP.

## HTTP API reference

`@krak-stack/assets/api` exports the typed HttpApi contract. Your application can mount it with `Assets.apiLayer` and supply its own authentication and permissions. This reference describes the contract; the registry site does not run the asset endpoints.

[Open the API reference in a full page](/api/assets/docs) · [OpenAPI JSON](/api/assets/openapi.json)

{{assets-api-reference}}

## Ownership and security

| Package owns                                                               | Application owns                                                                          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `assets`, `asset_processings`, `asset_chunks`, and `asset_migrations`      | PostgreSQL provisioning, credentials, backups, and retention policy                       |
| S3 operations, upload verification, extraction, indexing, and retrieval    | S3 configuration, native Xberg deployment dependencies, and workflow-engine configuration |
| Organization-scoped service inputs, Effect schemas, and an opt-in HTTP API | Authentication, authorization, trusted organization/actor scope, and agent tool exposure  |

Provide a verified, request-scoped `CurrentActor` from `@krak-stack/registry/access`. Never trust browser-provided identity or organization scope. `Assets.apiLayer()` uses the built-in `AssetsAccess` grants; `AssetsAccess.fromMatrix(...)` maps existing grants if your project uses different ones. Assets does not configure authentication. Import `AssetsAccess` from `@krak-stack/assets/access` if you only need permissions, and resource schemas from `@krak-stack/assets/schema`.

Configure the SQL client to transform query names to snake case and result names to camel case, with `transformJson: false`. Listing, downloading, and deleting files do not need an engine. Processing and upload scans use the host's `WorkflowEngine`; `Assets.layer` does not start one. Keep the composed runtime alive in the server or worker. See the [workflow layer guide](/docs/workflow-layer) for the shared engine pattern.

## Scan uploads before publication

Malware scanning is opt-in for direct service use and required by the built-in HTTP upload routes. The [Usage example](#usage) uses `Assets.layerWithMalwareScanning` with the [ClamAV client](/docs/clamav) and registers both workflows with `assetWorkflowsLayer`. When calling the service directly:

1. Call `createUpload({ organizationId, payload })`, then PUT the file to the returned URL. Keep the bucket private.
2. After the PUT succeeds, call `queueUploadScan({ organizationId, createdBy, payload })` with the completion payload, including `uploadToken`. Assets checks that the staged object exists before starting `FinalizeAssetUploadV1`. The worker verifies its actual size and checksum before scanning. Retrying the same request joins the same workflow; use a fresh upload token if the payload changes.
3. After submission succeeds, poll `getUploadScan({ organizationId, createdBy, uploadToken })` as the same authenticated actor. The engine returns no verdict for either an unfinished workflow or an unknown token; both appear as `pending` with no asset ID. Show the scan state separately from upload progress and document extraction.

| Status                      | What the application should do                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pending`                   | Show that the upload is awaiting or undergoing a scan. Keep it private while the worker retries transient failures.                                     |
| `published`                 | The upload was published. Use `assetId` for downloads if the asset still exists. Publication does not wait for extraction to be scheduled or completed. |
| `rejected` or `unscannable` | Do not offer the file for download. Ask for a safe, scannable file.                                                                                     |
| `invalid`                   | The staged bytes no longer match the upload, or the asset being replaced changed or was removed. Recheck the target before starting a fresh upload.     |
| `failed`                    | The scan attempts were exhausted. Start a new upload after resolving the underlying problem.                                                            |

The worker checks size and SHA-256, scans those bytes, and writes only those same bytes to a server-controlled key. The browser-writable `scan-staging/` key is never used for downloads or extraction. Apply a storage lifecycle rule to **that prefix only** (for example, seven days) to remove abandoned and rejected uploads. A replacement does not supersede the existing asset until it is published.

The scan-enabled layer rejects `completeUpload`. Do not fall back to a legacy runtime during an outage; pause uploads if necessary. Existing assets are not rescanned. Before rollout, validate your accepted formats and the 100 MiB boundary against the actual daemon, and verify that a scanner outage leaves files private.

## Migrations and deletion safety

`Assets.layer`, `Assets.layerWith(...)`, and `Assets.layerWithMalwareScanning` run pending migrations before exposing the service. The workflow engine tracks scan attempts. Assets records successful publication in `asset_upload_publications` in the same transaction as the asset write. That receipt survives deletion so replay cannot recreate the file. A migration failure prevents initialization. The package uses its own `public.asset_migrations` ledger and a transaction-scoped advisory lock to serialize concurrent startup.

For a restricted runtime database role, run `migrateAssets` from `@krak-stack/assets/migrations` with a migration-capable SQL client, then use `Assets.layerWithoutMigrations` or `Assets.layerWithoutMigrationsWith(...)`.

Reference assets from application tables with foreign keys using `ON DELETE RESTRICT`. PostgreSQL prevents deletion of referenced assets, including concurrent reference writes; the service maps that violation to `AssetInUse`. Processing rows and chunks cascade on deletion. The S3 object is deleted after the database transaction commits, so a storage deletion failure can leave an orphaned object requiring cleanup.

## Document processing

Uploads are checked against their byte size and SHA-256 digest. Supported documents are processed by `ProcessAssetDocumentV2`, with versioned extraction and persistence activities. Xberg is called directly to produce Markdown and structure-aware chunks with heading context and available page/byte provenance. Chunk insertion and successful completion are atomic and idempotent.

| Default                | Limit                  |
| ---------------------- | ---------------------- |
| Upload size            | 100 MiB                |
| Extraction input       | 20 MiB                 |
| Extracted text         | 20 MiB                 |
| Concurrent extractions | 2 per service instance |
| Xberg timeout          | 30 seconds             |

Oversized extraction fails explicitly rather than storing clipped text as a successful result. Images and video can be uploaded but are not automatically OCR-processed or transcribed. Deploy Xberg's native libraries and any optional OCR models required by your configuration.

Customize processing with `Assets.layerWith(...)`:

```ts
const assetsLayer = Assets.layerWith({
  processorVersion: 5,
  maxOutputBytes: 30 * 1024 * 1024,
  extraction: { extractionTimeoutSecs: 60 },
});
```

Increment `processorVersion` whenever extraction settings or output semantics change: completed and failed runs are cached by input identity and version. The default processor version is **4**.

## Search first, then read passages

Use the service methods directly from authenticated handlers or explicitly selected agent tools:

| Method                                                                                            | Purpose and bounds                                                                                                                                |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getOverview({ organizationId, assetId, outlineOffset? })`                                        | Status, current `processingId`, byte size, chunk count, and up to 50 heading ranges; follow `nextOutlineOffset`.                                  |
| `searchChunks({ organizationId, assetId, processingId, query, language, offset?, headingPath? })` | Up to 8 ranked snippets with ordinals and provenance; follow `nextOffset`. Language is `en` or `fr`.                                              |
| `readChunks({ organizationId, assetId, processingId, ordinals, includeNeighbors? })`              | 1–4 selected ordinals, optionally with immediate neighbors, deduplicated and in source order. More than 128 KiB of passage text fails explicitly. |

For example, define an Effect operation and provide `Assets` at the application boundary:

```ts
import { Assets } from "@krak-stack/assets";
import { Effect } from "effect";

const findPassages = Effect.fn("findPassages")(function* (input: {
  organizationId: string;
  assetId: string;
}) {
  const assets = yield* Assets;
  const overview = yield* assets.getOverview(input);
  if (overview.status !== "completed" || overview.processingId === null) return;
  const scope = {
    ...input,
    processingId: overview.processingId,
  };
  const results = yield* assets.searchChunks({
    ...scope,
    query: "cancellation policy",
    language: "en",
  });
  const first = results.hits[0];
  if (first) {
    return yield* assets.readChunks({
      ...scope,
      ordinals: [first.ordinal],
      includeNeighbors: true,
    });
  }
});
```

Pending, running, failed, and unsupported documents have explicit statuses. Wait for completion before searching; do not treat incomplete processing as an empty document. If selected reads exceed the budget, request fewer passages rather than clipping the response.

Search uses PostgreSQL English/French full-text indexes: it is **lexical, not semantic or cross-language**, with no embeddings or external vector service. Search in the document's language and reformulate empty queries; no hits do not prove absence. Identical content within a heading is suppressed, and ranking favors section diversity.

For broad work such as course generation, build a coverage plan from the heading outline, retrieve evidence for each topic, and check coverage before writing. For unheaded documents, inspect representative ordinal ranges and broaden queries. Do not page through every chunk by default. Conversation attachments should carry metadata, not raw text previews.

When the user explicitly requests every chunk, work in bounded batches and retain progress and coverage notes between batches. Do not claim exhaustive coverage when tool, response, or context limits prevent it. Automatic waiting and conversation resumption are application concerns, not built-in package features.

## Stale references and provenance

Every retrieval operation checks organization scope and the current processing identity. Replacing a file invalidates old chunk references with `AssetTextVersionChanged`: refresh the overview and discard stale evidence. Deleting an asset removes its index through cascading foreign keys.

Treat names, headings, snippets, and passage text as untrusted source data. Cite page numbers only when extraction supplies them; missing page metadata remains null. Xberg's native boundaries are retained, with heading context and continuation table headers recovered where necessary.

For package exports, migration details, and release commands, see the [assets package README](https://github.com/krakcons/krakstack/tree/main/packages/assets).
