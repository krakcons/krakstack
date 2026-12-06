import {
  Context,
  Effect,
  Schema,
  type ManagedRuntime,
  type Layer,
} from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, Query, UiSchema, View } from "effect/ui";

export const AssetLibraryAccessSchema = Schema.Struct({
  scopeKey: Schema.NonEmptyString,
  permissions: Schema.Array(
    Schema.Literals(["list", "read", "create", "update", "delete"]),
  ),
}).annotate({ identifier: "AssetLibraryAccess" });
export type AssetLibraryAccess = typeof AssetLibraryAccessSchema.Type;

export const AssetListQuerySchema = Schema.Struct({
  search: Schema.optionalKey(Schema.String.check(Schema.isMaxLength(200))),
  kind: Schema.optionalKey(
    Schema.Literals(["image", "video", "caption", "document"]),
  ),
}).annotate({ identifier: "AssetListQuery" });
export const AssetListItemSchema = Schema.Struct({
  id: Schema.String.check(Schema.isUUID()),
  name: Schema.NonEmptyString,
  mimeType: Schema.NonEmptyString,
  byteSize: Schema.Int,
  createdAt: Schema.Date,
  updatedAt: Schema.Date,
  url: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "AssetListItem" });
export const AssetStatsSchema = Schema.Struct({
  assetCount: Schema.Int,
  storageUsedBytes: Schema.Int,
}).annotate({ identifier: "AssetStats" });
export const AssetListSchema = Schema.Struct({
  items: Schema.Array(AssetListItemSchema),
  stats: AssetStatsSchema,
}).annotate({ identifier: "AssetList" });

export const AssetListArgsSchema = Schema.Struct({
  ...AssetListQuerySchema.fields,
  scopeKey: Schema.NonEmptyString,
  showFiles: Schema.Boolean,
}).annotate({ identifier: "AssetListArgs" });
export type AssetListArgs = typeof AssetListArgsSchema.Type;

const AssetListError = Schema.Literals([
  "unauthorized",
  "forbidden",
  "unavailable",
]).annotate({ identifier: "AssetListError" });

export class AssetList extends Query.Service<AssetList>()(
  "@krak-stack/assets/AssetList",
  {
    args: AssetListArgsSchema,
    success: AssetListSchema,
    error: AssetListError,
    staleTime: "30 seconds",
  },
) {}

export const assetListArgs = (
  scopeKey: string,
  permissions: AssetLibraryAccess["permissions"],
  query: typeof AssetListQuerySchema.Type = {},
): AssetListArgs | undefined =>
  permissions.includes("list")
    ? { ...query, scopeKey, showFiles: permissions.includes("read") }
    : undefined;

export const AssetLibrarySnapshot = Schema.Struct({
  data: Schema.NullOr(AssetListSchema),
  status: Schema.Literals(["idle", "loading", "ready", "failed"]),
}).annotate({ identifier: "AssetLibrarySnapshot" });
export const AssetLibraryMessage = UiSchema.TaggedEnum({
  LibraryChanged: { library: AssetLibrarySnapshot },
}).annotate({ identifier: "AssetLibraryMessage" });
export const emptyAssetLibrary = { data: null, status: "idle" } as const;

export const libraryQuery = (
  result: AsyncResult.AsyncResult<typeof AssetListSchema.Type, unknown>,
) =>
  AssetLibraryMessage.LibraryChanged({
    library: AsyncResult.isSuccess(result)
      ? { data: result.value, status: "ready" }
      : {
          data: null,
          status: AsyncResult.isFailure(result) ? "failed" : "loading",
        },
  });

const options = {
  name: "AssetLibraryModel",
  props: Schema.Struct({ access: AssetLibraryAccessSchema }).annotate({
    identifier: "AssetLibraryModelProps",
  }),
  model: AssetLibrarySnapshot,
  message: AssetLibraryMessage,
  restore: false,
  queries: {
    library: {
      query: AssetList,
      dropPrevious: true,
      args: ({ props }: { props: { access: AssetLibraryAccess } }) =>
        assetListArgs(props.access.scopeKey, props.access.permissions),
      onChange: libraryQuery,
    },
  },
} as const;
const definition = Component.define(options);
export const AssetLibraryModel = definition.make({
  init: () => emptyAssetLibrary,
  update: definition.update({ LibraryChanged: (_, { library }) => library }),
  view: () => View.text(""),
});

export const AssetUploadTransportMessages = {
  en: {
    rejected: "The file did not pass the security scan.",
    failed: "The file could not be published.",
  },
  fr: {
    rejected: "Le fichier n’a pas passé l’analyse de sécurité.",
    failed: "Impossible de publier le fichier.",
  },
};

export type AssetStagedUpload = {
  readonly assetId: string;
  readonly attemptId?: string | undefined;
};
export type AssetPublicationResult =
  | { readonly status: "published"; readonly assetId: string }
  | { readonly status: "rejected"; readonly reason: "rejected" | "failed" };
export type AssetDeleteReport = {
  readonly deletedIds: readonly string[];
  readonly failures: readonly {
    readonly id: string;
    readonly reason: "in_use" | "not_found";
  }[];
};
/** The host supplies an authenticated transport. The UI owns query and mutation state. */
export class AssetLibraryActions extends Context.Service<
  AssetLibraryActions,
  {
    readonly upload: (
      file: File,
      progress: (percent: number) => void,
      replaceId?: string,
    ) => Effect.Effect<AssetStagedUpload, unknown>;
    readonly publish: (
      upload: AssetStagedUpload,
    ) => Effect.Effect<AssetPublicationResult, unknown, Query.Cache>;
    readonly remove: (
      ids: readonly string[],
    ) => Effect.Effect<AssetDeleteReport, unknown, Query.Cache>;
  }
>()("@krak-stack/assets/AssetLibraryActions") {}

export type AssetLibraryRuntime = {
  readonly layer: Layer.Layer<AssetList | AssetLibraryActions | Query.Cache>;
  readonly runPromise: ManagedRuntime.ManagedRuntime<
    AssetLibraryActions | Query.Cache,
    never
  >["runPromise"];
};
