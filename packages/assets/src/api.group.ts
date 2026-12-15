import { Schema } from "effect";
import {
  HttpApi,
  HttpApiEndpoint,
  HttpApiError,
  HttpApiGroup,
  HttpApiSchema,
  OpenApi,
} from "effect/http-api";
import packageJson from "../package.json" with { type: "json" };
import {
  AssetListSchema,
  AssetListQuerySchema,
  AssetDeleteResultSchema,
  AssetIdsPayloadSchema,
  AssetNotFound,
  AssetDetailsSchema,
  AssetChunksQuerySchema,
  AssetChunksResponseSchema,
  AssetParamsSchema,
  AssetRenamePayloadSchema,
  AssetTextChunkInvalid,
  AssetTextVersionChanged,
  AssetUploadInvalid,
  AssetUploadPayloadSchema,
  AssetUploadAttemptQuery,
  AssetUploadStartSchema,
  AssetUploadStateSchema,
} from "./schema.js";

const internal = HttpApiError.InternalServerError;
const accessErrors = [HttpApiError.Unauthorized, HttpApiError.Forbidden];
const chunkErrors = [
  ...accessErrors,
  AssetNotFound,
  AssetTextChunkInvalid,
  AssetTextVersionChanged,
  internal,
] as const;

export const AssetsApiGroup = HttpApiGroup.make("assets")
  .annotateMerge(
    OpenApi.annotations({
      title: "Assets",
      description:
        "Manage organization files and retrieve text from processed documents.",
    }),
  )
  .add(
    HttpApiEndpoint.get("list", "/assets", {
      query: AssetListQuerySchema,
      success: AssetListSchema,
      error: [...accessErrors, internal],
    }).annotateMerge(
      OpenApi.annotations({
        summary: "List assets",
        description:
          "Requires list access. Search filters filenames, not document text. There is no pagination. Stats cover the whole organization regardless of filters. File URLs are included only with read access.",
      }),
    ),
    HttpApiEndpoint.get("file", "/assets/:assetId/file", {
      params: AssetParamsSchema,
      query: Schema.Struct({
        download: Schema.optionalKey(Schema.Literal("1")),
        v: Schema.optionalKey(
          Schema.String.check(Schema.isPattern(/^-?\d{1,16}$/)),
        ),
      }).annotate({ identifier: "AssetFileQuery" }),
      success: [HttpApiSchema.Empty(302), HttpApiSchema.StreamUint8Array()],
      error: [...accessErrors, AssetNotFound, internal],
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Open an asset file",
        description:
          "Requires read access. The stable URL redirects to a temporary signed storage URL for previews. Add download=1 to receive the file as an attachment. The optional v parameter separates browser thumbnail cache entries; it does not select a historical file.",
      }),
    ),
    HttpApiEndpoint.get("getAsset", "/assets/:assetId", {
      params: AssetParamsSchema,
      query: Schema.Struct({
        ...AssetUploadAttemptQuery.fields,
        outlineOffset: Schema.optionalKey(
          Schema.Int.check(Schema.isBetween({ minimum: 0, maximum: 100000 })),
        ),
      }).annotate({ identifier: "AssetDetailsQuery" }),
      success: Schema.Union([AssetDetailsSchema, AssetUploadStateSchema]),
      error: [...accessErrors, AssetNotFound, internal],
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Get asset details or upload status",
        description:
          "Returns details for a published asset with read access. Before publication the initiating actor can see uploadStatus. Pass attemptId to check a replacement without changing the published asset. Use nextOutlineOffset to continue the outline.",
      }),
    ),
    HttpApiEndpoint.get("getAssetChunks", "/assets/:assetId/chunks", {
      params: AssetParamsSchema,
      query: AssetChunksQuerySchema,
      success: AssetChunksResponseSchema,
      error: chunkErrors,
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Search or read document chunks",
        description:
          "Requires read access. Use query to get up to eight keyword-search hits in English or French, or repeat ids to read one to four exact chunks. Do not mix the modes. Search resolves the current index automatically; stale or mismatched chunk IDs return 409. Use nextOffset for more hits.",
      }),
    ),
    HttpApiEndpoint.post("createAssetUpload", "/assets", {
      payload: AssetUploadPayloadSchema,
      success: AssetUploadStartSchema,
      error: [...accessErrors, AssetNotFound, AssetUploadInvalid, internal],
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Start an asset upload",
        description:
          "Requires create access, or update access when replacing a file. Returns a reserved assetId and, only for replacements, an attemptId. PUT the file to uploadUrl with the returned contentType, then call the asset completion route.",
      }),
    ),
    HttpApiEndpoint.post("completeAssetUpload", "/assets/:assetId/complete", {
      params: AssetParamsSchema,
      query: AssetUploadAttemptQuery,
      success: HttpApiSchema.StreamSse({
        data: AssetUploadStateSchema,
        error: internal,
        // Bun hosts can close an idle response after 10 seconds.
        keepAlive: "5 seconds",
      }),
      error: [...accessErrors, AssetNotFound, AssetUploadInvalid, internal],
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Finalize an upload and stream its progress",
        description:
          "Call after the signed PUT succeeds. Requires the initiating actor and the original create or update permission. Pass attemptId for replacements. Streams the current status and subsequent changes, then closes after a terminal status.",
      }),
    ),
    HttpApiEndpoint.patch("renameAsset", "/assets/:assetId", {
      params: AssetParamsSchema,
      payload: AssetRenamePayloadSchema,
      success: HttpApiSchema.NoContent,
      error: [...accessErrors, AssetNotFound, internal],
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Rename an asset",
        description:
          "Requires update access. Changes the name without replacing the file.",
      }),
    ),
    HttpApiEndpoint.delete("deleteAssets", "/assets", {
      payload: AssetIdsPayloadSchema,
      success: AssetDeleteResultSchema,
      error: [...accessErrors, internal],
    }).annotateMerge(
      OpenApi.annotations({
        summary: "Delete assets",
        description:
          "Requires delete access. Returns deleted IDs and per-asset failures. Referenced assets are not deleted.",
      }),
    ),
  );

export const AssetsApi = HttpApi.make("AssetsApi")
  .annotate(OpenApi.Version, packageJson.version)
  .add(AssetsApiGroup)
  .prefix("/api");
