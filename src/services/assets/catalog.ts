import { Effect, Option, Schema } from "effect";
import { SqlSchema, type SqlClient } from "effect/sql";
import {
  AssetListRequestSchema,
  AssetOrganizationRequestSchema,
  AssetRequestSchema,
  AssetRenameRequestSchema,
  AssetNotFound,
  AssetRowSchema,
  AssetStatsSchema,
} from "./api.schema.js";

export const makeAssetCatalog = (sql: SqlClient.SqlClient) => {
  const listFilter = ({ search, kind }: typeof AssetListRequestSchema.Type) => {
    const name = search?.trim().toLowerCase();
    const category = kind
      ? sql`AND CASE
          WHEN lower(mime_type) LIKE 'image/%' THEN 'image'
          WHEN lower(mime_type) LIKE 'video/%' THEN 'video'
          WHEN lower(trim(split_part(mime_type, ';', 1))) = 'text/vtt' THEN 'caption'
          ELSE 'document'
        END = ${kind}`
      : sql``;
    return sql`TRUE
      ${name ? sql`AND strpos(lower(name), ${name}) > 0` : sql``}
      ${category}`;
  };
  const aggregates = sql`count(*)::double precision AS asset_count,
    coalesce(sum(byte_size), 0)::double precision AS storage_used_bytes`;
  const list = SqlSchema.findAll({
    Request: AssetListRequestSchema,
    Result: AssetRowSchema,
    execute: (request) =>
      sql`SELECT * FROM assets
        WHERE organization_id = ${request.organizationId} AND ${listFilter(request)}
          ORDER BY updated_at DESC, id DESC`,
  });

  const findAsset = (lock: boolean) =>
    SqlSchema.findOneOption({
      Request: AssetRequestSchema,
      Result: AssetRowSchema,
      execute: ({ organizationId, assetId }) =>
        sql`SELECT * FROM assets WHERE id = ${assetId} AND organization_id = ${organizationId} ${lock ? sql`FOR UPDATE` : sql``}`,
    });

  const stats = SqlSchema.findOne({
    Request: AssetOrganizationRequestSchema,
    Result: AssetStatsSchema,
    execute: ({ organizationId }) =>
      sql`SELECT ${aggregates}
          FROM assets WHERE organization_id = ${organizationId}`,
  });

  const saveName = SqlSchema.findOneOption({
    Request: AssetRenameRequestSchema,
    Result: Schema.Struct({ id: AssetRowSchema.fields.id }),
    execute: ({ organizationId, assetId, name }) =>
      sql`UPDATE assets
        SET name = ${name},
            updated_at = CASE WHEN name <> ${name} THEN now() ELSE updated_at END
        WHERE id = ${assetId} AND organization_id = ${organizationId}
        RETURNING id`,
  });

  const rename = Effect.fn("Assets.rename")(function* (
    request: typeof AssetRenameRequestSchema.Type,
  ) {
    const validated = yield* Schema.decodeEffect(AssetRenameRequestSchema)(
      request,
    );
    const row = yield* saveName(validated);
    if (Option.isNone(row))
      return yield* new AssetNotFound({ assetId: request.assetId });
    return yield* Effect.void;
  });

  const query = Effect.fn("Assets.query")(function* (
    request: typeof AssetListRequestSchema.Type,
  ) {
    const items = yield* list(request);
    const summary = yield* stats({ organizationId: request.organizationId });
    return { items, stats: summary };
  });

  return {
    list,
    query,
    stats,
    rename,
    readAsset: findAsset(false),
    lockAsset: findAsset(true),
  };
};
