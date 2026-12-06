---
"@krak-stack/assets": patch
"@krak-stack/registry": patch
---

Expose project roles, permission policies, and `CurrentActor` through `@krak-stack/registry/access`, without coupling reusable services to an authentication provider. Assets reads the verified request actor directly and ships a standalone `AssetsAccess` role definition. `Assets.apiLayer()` uses those grants by default and accepts an explicit permission matrix for existing projects.

Compose Registry access definitions with `.merge(AssetsAccess)`. Matching role names gain the incoming grants without replacing existing grants or importing new roles. Override role matches when the names differ.

Mount an authorized asset list and stable file redirects through `Assets.apiLayer`, with a typed `AssetsApi` contract.

Expose a typed HTTP client at `@krak-stack/assets/client` and the opt-in `AssetList` Query at `@krak-stack/assets/queries`. List-only callers receive metadata without file URLs.

Export `assetWorkflowsLayer` to register document processing and upload scanning together on the application's workflow engine.

Complete browser uploads using the reserved asset ID, with a separate attempt ID only for replacements. Poll upload status on the asset URL, and open or download the file using its stable `url`. Organization asset statistics are computed in PostgreSQL.

Consolidate asset listing and organization-wide stats into `GET /api/assets`. The route returns all matching assets without server-side pagination.

Start uploads at `POST /api/assets`, fetch details at `GET /api/assets/:assetId`, and search or read document chunks at `GET /api/assets/:assetId/chunks`. HTTP clients use chunk IDs instead of processing IDs.

Move asset authoring HTTP handlers into the package: document retrieval, statistics, scanned uploads, replacement, and bulk deletion. Upload intents bind actor, organization, and replacement target. Export browser transport and mutation Commands through `@krak-stack/assets/commands`.
