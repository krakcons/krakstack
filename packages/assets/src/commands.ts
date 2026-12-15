import { Effect, Layer, ManagedRuntime, Option, Schema, Stream } from "effect";
import { Digest } from "effect/crypto";
import { Command, Query } from "effect/ui";
import { AssetsClient } from "./client.js";
import {
  AssetLibraryActions,
  AssetList,
  type AssetLibraryRuntime,
} from "./services/assets/library.js";
import { assetListLayer } from "./queries.js";
import {
  assetFileMimeType,
  assetUploadMimeTypes,
} from "./services/assets/schema.js";
import {
  AssetDeleteResultSchema,
  AssetUploadInvalid,
  AssetIdsPayloadSchema,
  AssetUploadTargetSchema,
  AssetUploadStateSchema,
  AssetUploadSizeSchema,
} from "./schema.js";

export const fileMimeType = assetFileMimeType;

class AssetTransferFailed extends Schema.TaggedError<AssetTransferFailed>()(
  "AssetTransferFailed",
  {},
) {}

export const uploadAsset = Effect.fn("Assets.uploadAsset")(function* (
  file: File,
  onProgress: (percent: number) => void,
  assetId?: string,
) {
  // Reject before allocating a buffer or asking the server for a signed URL.
  const byteSize = yield* Schema.decodeEffect(AssetUploadSizeSchema)(file.size);
  const mimeType = fileMimeType(file);
  if (!assetUploadMimeTypes.has(mimeType))
    return yield* new AssetUploadInvalid({ message: "Unsupported file type" });
  const client = yield* AssetsClient;
  const checksum = yield* Effect.tryPromise(() => file.arrayBuffer()).pipe(
    Effect.flatMap((buffer) =>
      Digest.Digest.use((digest) =>
        digest.digestHex(Digest.sha256, new Uint8Array(buffer)),
      ),
    ),
    Effect.provide(Digest.layerWebCrypto),
  );
  const payload = {
    name: file.name,
    mimeType,
    byteSize,
    checksum,
    ...(assetId ? { assetId } : {}),
  };
  const upload = yield* client.assets.createAssetUpload({ payload });
  yield* Effect.callback<void, AssetTransferFailed>((resume) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", upload.uploadUrl);
    xhr.setRequestHeader("Content-Type", upload.contentType);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0)
        onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () =>
      resume(
        xhr.status >= 200 && xhr.status < 300
          ? Effect.void
          : Effect.fail(new AssetTransferFailed()),
      );
    xhr.onerror = xhr.onabort = () =>
      resume(Effect.fail(new AssetTransferFailed()));
    xhr.send(file);
    return Effect.sync(() => xhr.abort());
  });
  return {
    assetId: upload.assetId,
    ...(upload.attemptId ? { attemptId: upload.attemptId } : {}),
  };
});

export type StagedAssetUpload = Effect.Success<ReturnType<typeof uploadAsset>>;

const publication = Effect.fn("Assets.publishAsset")(function* (
  { assetId, attemptId }: typeof AssetUploadTargetSchema.Type,
  onMalwareCheck?: () => void,
) {
  const client = yield* AssetsClient;
  const request = {
    params: { assetId },
    query: attemptId ? { attemptId } : {},
  };
  const report = (result: typeof AssetUploadStateSchema.Type) =>
    Effect.sync(() => {
      if (result.phase === "scanning-malware") onMalwareCheck?.();
    });
  const events = yield* client.assets.completeAssetUpload(request);
  const terminal = yield* events.pipe(
    Stream.tap(report),
    Stream.filter(({ uploadStatus }) => uploadStatus !== "pending"),
    Stream.runHead,
  );
  return yield* Option.match(terminal, {
    onSome: Effect.succeed,
    onNone: () =>
      Effect.fail(
        new Error("Upload status stream closed before publication finished"),
      ),
  });
}, Effect.timeout("40 minutes"));

export const publishAsset = (
  payload: typeof AssetUploadTargetSchema.Type,
  onMalwareCheck?: () => void,
) =>
  publication(payload, onMalwareCheck).pipe(
    Effect.tap(({ uploadStatus }) =>
      uploadStatus === "published" ? AssetList.invalidate() : Effect.void,
    ),
  );

export const deleteAssets = (ids: readonly string[]) =>
  AssetsClient.use((client) =>
    client.assets.deleteAssets({ payload: { ids } }),
  ).pipe(
    Effect.tap(({ deletedIds }) =>
      deletedIds.length > 0 ? AssetList.invalidate() : Effect.void,
    ),
    // A failed response may follow one or more committed deletes.
    Effect.tapError(() => AssetList.invalidate()),
  );

const CommandError = Schema.Literal("unavailable");

export class PublishAsset extends Command.Service<PublishAsset>()(
  "@krak-stack/assets/PublishAsset",
  {
    args: AssetUploadTargetSchema,
    success: AssetUploadStateSchema,
    error: CommandError,
  },
) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* AssetsClient;
      return (payload: typeof AssetUploadTargetSchema.Type) =>
        publishAsset(payload).pipe(
          Effect.provideService(AssetsClient, client),
          Effect.mapError(() => "unavailable"),
        );
    }),
  );
}

export class DeleteAssets extends Command.Service<DeleteAssets>()(
  "@krak-stack/assets/DeleteAssets",
  {
    args: AssetIdsPayloadSchema,
    success: AssetDeleteResultSchema,
    error: CommandError,
  },
) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* AssetsClient;
      return ({ ids }: typeof AssetIdsPayloadSchema.Type) =>
        deleteAssets(ids).pipe(
          Effect.provideService(AssetsClient, client),
          Effect.mapError(() => "unavailable"),
        );
    }),
  );
}

export const assetLibraryLayer = Layer.merge(
  assetListLayer,
  Layer.effect(
    AssetLibraryActions,
    Effect.gen(function* () {
      const client = yield* AssetsClient;
      return AssetLibraryActions.of({
        upload: (file, progress, replaceId) =>
          uploadAsset(file, progress, replaceId).pipe(
            Effect.provideService(AssetsClient, client),
          ),
        publish: (upload, onMalwareCheck) =>
          publishAsset(upload, onMalwareCheck).pipe(
            Effect.provideService(AssetsClient, client),
            Effect.map(({ assetId, uploadStatus }) =>
              uploadStatus === "published"
                ? { status: "published", assetId }
                : {
                    status: "rejected",
                    reason: uploadStatus === "rejected" ? "rejected" : "failed",
                  },
            ),
          ),
        remove: (ids) =>
          deleteAssets(ids).pipe(Effect.provideService(AssetsClient, client)),
        rename: (assetId, name) =>
          client.assets
            .renameAsset({ params: { assetId }, payload: { name } })
            .pipe(Effect.tap(() => AssetList.invalidate())),
      });
    }),
  ),
);

export const makeAssetLibraryRuntime = (
  clientLayer: Layer.Layer<AssetsClient>,
): AssetLibraryRuntime & { readonly dispose: () => Promise<void> } => {
  const runtime = ManagedRuntime.make(
    assetLibraryLayer.pipe(
      Layer.provide(clientLayer),
      Layer.merge(Query.layer()),
    ),
  );
  return {
    layer: Layer.effectContext(Effect.promise(() => runtime.context())),
    runPromise: runtime.runPromise,
    dispose: runtime.dispose,
  };
};
