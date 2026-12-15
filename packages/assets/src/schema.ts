import { Schema } from "effect";
import { AssetNameSchema } from "./services/assets/schema.js";

export const AssetRenamePayloadSchema = Schema.Struct({
  name: AssetNameSchema,
}).annotate({ identifier: "AssetRenamePayload" });

export const AssetPermissionSchema = Schema.Literals([
  "list",
  "create",
  "read",
  "update",
  "delete",
]).annotate({ identifier: "AssetPermission" });

export type AssetPermission = typeof AssetPermissionSchema.Type;

export const PostgresForeignKeyViolationSchema = Schema.Struct({
  // Postgres reports RESTRICT as 23001 and other FK violations as 23503.
  code: Schema.Literals(["23001", "23503"]),
}).annotate({ identifier: "PostgresForeignKeyViolation" });

export const AssetSchema = Schema.Struct({
  id: Schema.String.check(Schema.isUUID()),
  organizationId: Schema.String,
  name: Schema.NonEmptyString,
  mimeType: Schema.NonEmptyString,
  byteSize: Schema.Int,
  checksum: Schema.NonEmptyString,
  metadata: Schema.Record(Schema.String, Schema.Unknown),
  createdBy: Schema.String,
  createdAt: Schema.Date,
  updatedAt: Schema.Date,
}).annotate({ identifier: "Asset" });

export const AssetUploadSizeSchema = Schema.Int.check(
  Schema.isBetween({ minimum: 1, maximum: 100 * 1024 * 1024 }),
).annotate({ identifier: "AssetUploadSize" });

export const AssetUploadPayloadSchema = Schema.Struct({
  name: Schema.NonEmptyString,
  mimeType: Schema.NonEmptyString,
  byteSize: Schema.Int,
  checksum: Schema.NonEmptyString,
  assetId: Schema.optional(Schema.String.check(Schema.isUUID())),
}).annotate({ identifier: "AssetUploadPayload" });

export const AssetUploadSchema = Schema.Struct({
  uploadToken: Schema.String.check(Schema.isUUID()),
  uploadUrl: Schema.String,
  contentType: Schema.NonEmptyString,
}).annotate({ identifier: "AssetUpload" });

export const AssetUploadTokenSchema = Schema.Struct({
  uploadToken: AssetUploadSchema.fields.uploadToken,
}).annotate({ identifier: "AssetUploadToken" });

export const AssetUploadCompletionPayloadSchema = Schema.Struct({
  ...AssetUploadPayloadSchema.fields,
  ...AssetUploadTokenSchema.fields,
}).annotate({ identifier: "AssetUploadCompletionPayload" });

export const AssetUploadScanKey = Schema.Struct({
  organizationId: Schema.String,
  createdBy: Schema.NonEmptyString,
  uploadToken: Schema.String.check(Schema.isUUID()),
}).annotate({ identifier: "AssetUploadScanKey" });

export const AssetUploadScanStatus = Schema.Struct({
  uploadToken: AssetUploadScanKey.fields.uploadToken,
  status: Schema.Literals([
    "pending",
    "published",
    "rejected",
    "unscannable",
    "invalid",
    "failed",
  ]),
  assetId: Schema.NullOr(Schema.String.check(Schema.isUUID())),
}).annotate({ identifier: "AssetUploadScanStatus" });

export const AssetUploadPhase = Schema.Literals([
  "verifying",
  "scanning-malware",
]).annotate({ identifier: "AssetUploadPhase" });

export const AssetUploadProgressSchema = Schema.Struct({
  ...AssetUploadScanStatus.fields,
  phase: Schema.optionalKey(AssetUploadPhase),
}).annotate({ identifier: "AssetUploadProgress" });

export const AssetUploadAttemptQuery = Schema.Struct({
  attemptId: Schema.optionalKey(
    AssetUploadSchema.fields.uploadToken.annotate({
      description: "Required for a replacement; omit it for a new asset.",
    }),
  ),
}).annotate({ identifier: "AssetUploadAttemptQuery" });

export const AssetUploadTargetSchema = Schema.Struct({
  assetId: AssetUploadSchema.fields.uploadToken,
  ...AssetUploadAttemptQuery.fields,
}).annotate({ identifier: "AssetUploadTarget" });

export const AssetUploadStartSchema = Schema.Struct({
  ...AssetUploadTargetSchema.fields,
  uploadUrl: AssetUploadSchema.fields.uploadUrl,
  contentType: AssetUploadSchema.fields.contentType,
}).annotate({ identifier: "AssetUploadStart" });

export const AssetUploadStateSchema = AssetUploadTargetSchema.mapFields(
  (fields) => ({
    ...fields,
    uploadStatus: AssetUploadScanStatus.fields.status,
    phase: Schema.optionalKey(AssetUploadPhase),
  }),
).annotate({ identifier: "AssetUploadState" });

export const AssetUploadPublication = Schema.Struct({
  executionId: Schema.NonEmptyString,
  assetId: Schema.String.check(Schema.isUUID()),
}).annotate({ identifier: "AssetUploadPublication" });

export const AssetUploadPublicationRequest = Schema.Struct({
  organizationId: AssetUploadScanKey.fields.organizationId,
  uploadToken: AssetUploadScanKey.fields.uploadToken,
}).annotate({ identifier: "AssetUploadPublicationRequest" });

export const AssetUploadFinalization = Schema.Struct({
  payload: AssetUploadPayloadSchema,
  assetId: Schema.String.check(Schema.isUUID()),
  previousObjectKey: Schema.optional(Schema.String),
}).annotate({ identifier: "AssetUploadFinalization" });

export const AssetParamsSchema = Schema.Struct({
  assetId: Schema.String.check(Schema.isUUID()),
}).annotate({ identifier: "AssetParams" });

export const AssetIdsPayloadSchema = Schema.Struct({
  ids: Schema.Array(Schema.String.check(Schema.isUUID())).check(
    Schema.isMinLength(1),
  ),
}).annotate({ identifier: "AssetIdsPayload" });

export type AssetIdsPayload = typeof AssetIdsPayloadSchema.Type;
export type Asset = typeof AssetSchema.Type;

export const AssetDeleteResultSchema = Schema.Struct({
  deletedIds: Schema.Array(Schema.String.check(Schema.isUUID())),
  failures: Schema.Array(
    Schema.Struct({
      id: Schema.String.check(Schema.isUUID()),
      reason: Schema.Union([
        Schema.Literal("not_found"),
        Schema.Literal("in_use"),
      ]),
    }),
  ),
}).annotate({ identifier: "AssetDeleteResult" });

export const AssetDownloadSchema = Schema.Struct({
  url: Schema.String,
}).annotate({ identifier: "AssetDownload" });

export const AssetTextSchema = Schema.Struct({
  id: Schema.String.check(Schema.isUUID()),
  name: Schema.NonEmptyString,
  mimeType: Schema.NonEmptyString,
  byteSize: Schema.Int,
  content: Schema.String,
}).annotate({ identifier: "AssetText" });

export const AssetExtractedTextSchema = Schema.Struct({
  content: Schema.String,
  contentByteSize: Schema.Int,
  truncated: Schema.Boolean,
}).annotate({ identifier: "AssetExtractedText" });

const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

export const AssetExtractedChunkSchema = Schema.Struct({
  ordinal: NonNegativeInt,
  content: Schema.NonEmptyString.check(Schema.isMaxLength(16384)),
  headingPath: Schema.String.check(Schema.isMaxLength(1000)),
  byteStart: NonNegativeInt,
  byteEnd: NonNegativeInt,
  firstPage: Schema.NullOr(Schema.Int),
  lastPage: Schema.NullOr(Schema.Int),
})
  .check(
    Schema.makeFilter(
      ({ byteStart, byteEnd }) =>
        byteEnd >= byteStart ||
        "The end offset must not precede the start offset",
    ),
  )
  .annotate({ identifier: "AssetExtractedChunk" });

export const AssetIndexedTextSchema = Schema.Struct({
  ...AssetExtractedTextSchema.fields,
  chunks: Schema.Array(AssetExtractedChunkSchema).check(
    Schema.isMinLength(1),
    Schema.isMaxLength(100000),
  ),
}).annotate({ identifier: "AssetIndexedText" });

export const AssetChunkSchema = Schema.Struct({
  ...AssetExtractedChunkSchema.fields,
  id: Schema.String.check(Schema.isUUID()),
  processingId: Schema.String.check(Schema.isUUID()),
}).annotate({ identifier: "AssetChunk" });

export const AssetOutlineEntrySchema = Schema.Struct({
  headingPath: Schema.String,
  firstOrdinal: NonNegativeInt,
  lastOrdinal: NonNegativeInt,
}).annotate({ identifier: "AssetOutlineEntry" });

export const AssetOverviewSchema = Schema.Struct({
  id: Schema.String.check(Schema.isUUID()),
  name: Schema.String,
  mimeType: Schema.String,
  processingId: Schema.NullOr(Schema.String.check(Schema.isUUID())),
  status: Schema.Literals([
    "pending",
    "running",
    "completed",
    "failed",
    "unsupported",
  ]),
  totalBytes: NonNegativeInt,
  totalChunks: NonNegativeInt,
  failure: Schema.NullOr(Schema.String),
}).annotate({ identifier: "AssetOverview" });

export const AssetOverviewResponseSchema = Schema.Struct({
  ...AssetOverviewSchema.fields,
  outline: Schema.Array(AssetOutlineEntrySchema),
  nextOutlineOffset: Schema.NullOr(NonNegativeInt),
}).annotate({ identifier: "AssetOverviewResponse" });

export const AssetOverviewRequestSchema = Schema.Struct({
  organizationId: Schema.String,
  assetId: Schema.String.check(Schema.isUUID()),
  outlineOffset: Schema.optional(
    NonNegativeInt.check(Schema.isLessThanOrEqualTo(100000)),
  ),
}).annotate({ identifier: "AssetOverviewRequest" });

export const AssetSearchRequestSchema = Schema.Struct({
  assetId: Schema.String.check(Schema.isUUID()),
  processingId: Schema.String.check(Schema.isUUID()),
  query: Schema.NonEmptyString.check(Schema.isMaxLength(500)),
  language: Schema.Literals(["en", "fr"]),
  offset: Schema.optional(
    NonNegativeInt.check(Schema.isLessThanOrEqualTo(100000)),
  ),
  headingPath: Schema.optional(Schema.String.check(Schema.isMaxLength(1000))),
}).annotate({ identifier: "AssetSearchRequest" });

export const AssetScopedSearchRequestSchema = Schema.Struct({
  ...AssetSearchRequestSchema.fields,
  processingId: Schema.optional(AssetSearchRequestSchema.fields.processingId),
  organizationId: Schema.String,
}).annotate({ identifier: "AssetScopedSearchRequest" });

export const AssetSearchHitSchema = Schema.Struct({
  id: AssetChunkSchema.fields.id,
  processingId: AssetChunkSchema.fields.processingId,
  ordinal: AssetChunkSchema.fields.ordinal,
  headingPath: AssetChunkSchema.fields.headingPath,
  byteStart: AssetChunkSchema.fields.byteStart,
  byteEnd: AssetChunkSchema.fields.byteEnd,
  firstPage: AssetChunkSchema.fields.firstPage,
  lastPage: AssetChunkSchema.fields.lastPage,
  snippet: Schema.String,
  score: Schema.Finite,
}).annotate({ identifier: "AssetSearchHit" });

export const AssetSearchResponseSchema = Schema.Struct({
  assetId: Schema.String.check(Schema.isUUID()),
  processingId: Schema.String.check(Schema.isUUID()),
  hits: Schema.Array(AssetSearchHitSchema),
  nextOffset: Schema.NullOr(NonNegativeInt),
}).annotate({ identifier: "AssetSearchResponse" });

export const AssetReadChunksRequestSchema = Schema.Struct({
  assetId: Schema.String.check(Schema.isUUID()),
  processingId: Schema.String.check(Schema.isUUID()),
  ordinals: Schema.Array(
    NonNegativeInt.check(Schema.isLessThanOrEqualTo(100000)),
  ).check(Schema.isMinLength(1), Schema.isMaxLength(4)),
  includeNeighbors: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "AssetReadChunksRequest" });

export const AssetScopedReadChunksRequestSchema = Schema.Struct({
  ...AssetReadChunksRequestSchema.fields,
  organizationId: Schema.String,
}).annotate({ identifier: "AssetScopedReadChunksRequest" });

export const AssetReadChunksResponseSchema = Schema.Struct({
  assetId: Schema.String.check(Schema.isUUID()),
  processingId: Schema.String.check(Schema.isUUID()),
  chunks: Schema.Array(AssetChunkSchema),
}).annotate({ identifier: "AssetReadChunksResponse" });

export const AssetChunkIdsSchema = Schema.Array(
  AssetChunkSchema.fields.id,
).check(Schema.isMinLength(1), Schema.isMaxLength(4));

export const AssetScopedReadChunkIdsSchema = Schema.Struct({
  assetId: AssetReadChunksRequestSchema.fields.assetId,
  organizationId: Schema.String,
  ids: AssetChunkIdsSchema,
  includeNeighbors: AssetReadChunksRequestSchema.fields.includeNeighbors,
}).annotate({ identifier: "AssetScopedReadChunkIds" });

export const AssetDetailsSchema = AssetOverviewResponseSchema.mapFields(
  ({ processingId: _, ...fields }) => ({ ...fields, url: Schema.String }),
).annotate({ identifier: "AssetDetails" });

const AssetChunkMatchesSchema = AssetSearchResponseSchema.mapFields(
  ({ processingId: _, ...fields }) => ({
    ...fields,
    hits: Schema.Array(
      AssetSearchHitSchema.mapFields(
        ({ processingId: _, ...hit }) => hit,
      ).annotate({ identifier: "AssetChunkMatch" }),
    ),
  }),
).annotate({ identifier: "AssetChunkMatches" });

const AssetChunkContentsSchema = AssetReadChunksResponseSchema.mapFields(
  ({ processingId: _, ...fields }) => ({
    ...fields,
    chunks: Schema.Array(
      AssetChunkSchema.mapFields(
        ({ processingId: _, ...chunk }) => chunk,
      ).annotate({ identifier: "AssetChunkContent" }),
    ),
  }),
).annotate({ identifier: "AssetChunkContents" });

export const AssetChunksResponseSchema = Schema.Union([
  AssetChunkMatchesSchema,
  AssetChunkContentsSchema,
]).annotate({ identifier: "AssetChunksResponse" });

export const AssetChunksQuerySchema = Schema.Struct({
  query: Schema.optionalKey(
    AssetSearchRequestSchema.fields.query.annotate({
      description:
        "Terms to search in the current document index. Use either query or ids.",
    }),
  ),
  language: Schema.optionalKey(
    AssetSearchRequestSchema.fields.language.annotate({
      description: "Document language for keyword search; defaults to en.",
    }),
  ),
  offset: Schema.optionalKey(
    NonNegativeInt.check(Schema.isLessThanOrEqualTo(100000)).annotate({
      description: "Continuation offset from a previous search response.",
    }),
  ),
  headingPath: AssetSearchRequestSchema.fields.headingPath,
  ids: Schema.optionalKey(
    AssetChunkIdsSchema.annotate({
      description:
        "One to four chunk IDs returned by search. Repeat ids for multiple chunks.",
    }),
  ),
  includeNeighbors: AssetReadChunksRequestSchema.fields.includeNeighbors,
}).annotate({ identifier: "AssetChunksQuery" });

export class AssetTextChunkInvalid extends Schema.TaggedError<
  AssetTextChunkInvalid,
  { readonly brand: unique symbol }
>()(
  "AssetTextChunkInvalid",
  { message: Schema.String },
  { httpApiStatus: 400 },
) {}

export class AssetTextVersionChanged extends Schema.TaggedError<
  AssetTextVersionChanged,
  { readonly brand: unique symbol }
>()(
  "AssetTextVersionChanged",
  { assetId: Schema.String },
  { httpApiStatus: 409 },
) {}

export class AssetExtractionFailed extends Schema.TaggedError<
  AssetExtractionFailed,
  { readonly brand: unique symbol }
>()("AssetExtractionFailed", { message: Schema.String }) {}

export const AssetStatsSchema = Schema.Struct({
  assetCount: Schema.Int,
  storageUsedBytes: Schema.Int,
}).annotate({ identifier: "AssetStats" });

export class AssetNotFound extends Schema.TaggedError<
  AssetNotFound,
  { readonly brand: unique symbol }
>()("AssetNotFound", { assetId: Schema.String }, { httpApiStatus: 404 }) {}

export class AssetUploadInvalid extends Schema.TaggedError<
  AssetUploadInvalid,
  { readonly brand: unique symbol }
>()("AssetUploadInvalid", { message: Schema.String }, { httpApiStatus: 400 }) {}

export class AssetInUse extends Schema.TaggedError<
  AssetInUse,
  { readonly brand: unique symbol }
>()("AssetInUse", { assetId: Schema.String }, { httpApiStatus: 409 }) {}

export type AssetUploadPayload = typeof AssetUploadPayloadSchema.Type;
export type AssetUploadCompletionPayload =
  typeof AssetUploadCompletionPayloadSchema.Type;

export const AssetRowSchema = Schema.Struct({
  ...AssetSchema.fields,
  objectKey: Schema.String,
}).annotate({ identifier: "AssetRow" });

export const AssetOrganizationRequestSchema = Schema.Struct({
  organizationId: Schema.String,
}).annotate({ identifier: "AssetOrganizationRequest" });

export const AssetListQuerySchema = Schema.Struct({
  search: Schema.optionalKey(Schema.String.check(Schema.isMaxLength(200))),
  kind: Schema.optionalKey(
    Schema.Literals(["image", "video", "caption", "document"]),
  ),
}).annotate({ identifier: "AssetListQuery" });

export const AssetListRequestSchema = Schema.Struct({
  ...AssetOrganizationRequestSchema.fields,
  ...AssetListQuerySchema.fields,
}).annotate({ identifier: "AssetListRequest" });

export const AssetListItemSchema = Schema.Struct({
  id: AssetSchema.fields.id,
  name: AssetSchema.fields.name,
  mimeType: AssetSchema.fields.mimeType,
  byteSize: AssetSchema.fields.byteSize,
  createdAt: AssetSchema.fields.createdAt,
  updatedAt: AssetSchema.fields.updatedAt,
  url: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "AssetListItem" });

export const AssetListSchema = Schema.Struct({
  items: Schema.Array(AssetListItemSchema),
  stats: AssetStatsSchema,
}).annotate({ identifier: "AssetList" });

export const AssetRequestSchema = Schema.Struct({
  ...AssetOrganizationRequestSchema.fields,
  ...AssetParamsSchema.fields,
}).annotate({ identifier: "AssetRequest" });

export const AssetRenameRequestSchema = Schema.Struct({
  ...AssetRequestSchema.fields,
  ...AssetRenamePayloadSchema.fields,
}).annotate({ identifier: "AssetRenameRequest" });

export const AssetProcessingSchema = Schema.Struct({
  id: Schema.String.check(Schema.isUUID()),
  assetId: Schema.String.check(Schema.isUUID()),
  checksum: Schema.String,
  mimeType: Schema.String,
  processorVersion: Schema.Int,
  status: Schema.Literals(["pending", "running", "completed", "failed"]),
  content: Schema.NullOr(Schema.String),
  contentByteSize: Schema.NullOr(Schema.Int),
  truncated: Schema.NullOr(Schema.Boolean),
  failure: Schema.NullOr(Schema.String),
  startedAt: Schema.NullOr(Schema.Date),
  completedAt: Schema.NullOr(Schema.Date),
  createdAt: Schema.Date,
}).annotate({ identifier: "AssetProcessing" });

export const AssetProcessingIdSchema = Schema.Struct({
  processingId: Schema.String.check(Schema.isUUID()),
}).annotate({ identifier: "AssetProcessingId" });
