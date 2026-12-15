import { Digest, SecureRandom } from "effect/crypto";
import * as S3 from "@distilled.cloud/s3";
import { Credentials } from "@distilled.cloud/s3/Credentials";
import { Endpoint } from "@distilled.cloud/s3/Endpoint";
import { Region } from "@distilled.cloud/s3/Region";
import { presignS3Url } from "@distilled.cloud/s3/Presign";
import { HttpClient } from "effect/http";
import {
  Array,
  Config,
  Context,
  Effect,
  Exit,
  Layer,
  Option,
  Schema,
  Semaphore,
  Stream,
} from "effect";
import { SqlClient, SqlSchema } from "effect/sql";
import { extract, ExtractInputKind } from "@xberg-io/xberg";
import { ClamAV } from "@krak-stack/registry/clamav";
import { AssetsAccess, type AssetsAuthorization } from "./access.js";

export {
  AssetsAccess,
  type AssetsAuthorization,
  type AssetsPermissionMatrix,
} from "./access.js";

import {
  AssetInUse,
  AssetExtractionFailed,
  AssetNotFound,
  AssetUploadInvalid,
  AssetUploadFinalization,
  AssetUploadCompletionPayloadSchema,
  AssetUploadPayloadSchema,
  AssetUploadPhase,
  AssetUploadProgressSchema,
  AssetUploadSizeSchema,
  AssetUploadPublication,
  AssetUploadPublicationRequest,
  AssetUploadScanKey,
  AssetUploadScanStatus,
  type AssetUploadCompletionPayload,
  type AssetUploadPayload,
  AssetRowSchema,
  AssetOrganizationRequestSchema,
  AssetRequestSchema,
  AssetProcessingSchema,
  AssetProcessingIdSchema,
  PostgresForeignKeyViolationSchema,
  AssetIndexedTextSchema,
} from "./schema.js";
import {
  defaultAssetProcessingOptions,
  PROCESSABLE_MIME_TYPES,
  type AssetProcessingOptions,
  AssetProcessingLimitsSchema,
} from "./processing.js";
import { FinalizeAssetUploadV1, ProcessAssetDocumentV2 } from "./workflow.js";
import { makeRetrieval } from "./retrieval.js";
import { contextualizeChunks } from "./chunks.js";
import { limitTextBytes } from "./text.js";
import { migrateAssets } from "./migrations.js";
import { makeAssetsApiLayer, makeAssetsHandlers } from "./api.builder.js";
import { makeAssetCatalog } from "./catalog.js";
import { isAssetUploadAllowed } from "./services/assets/schema.js";

export { Credentials as S3Credentials, Endpoint as S3Endpoint };

export type AssetsOptions = Partial<AssetProcessingOptions> & {
  /** S3 bucket override; defaults to S3_BUCKET. */
  readonly bucket?: string;
  /** Optional FileInput-style restriction on the built-in upload types. */
  readonly uploadAccept?: string;
};

const migrationsLayer = Layer.effectDiscard(migrateAssets);

const stagingKey = ({
  organizationId,
  uploadToken,
}: Pick<typeof AssetUploadScanKey.Type, "organizationId" | "uploadToken">) =>
  `scan-staging/organizations/${organizationId}/${uploadToken}`;
const scannedKey = (organizationId: string, executionId: string) =>
  `organizations/${organizationId}/scanned/${executionId}`;
const validateUpload = (payload: AssetUploadPayload, uploadAccept?: string) => {
  if (!Schema.is(AssetUploadSizeSchema)(payload.byteSize)) {
    return Effect.fail(
      new AssetUploadInvalid({
        message: "File size must be between 1 byte and 100 MiB",
      }),
    );
  }
  if (!isAssetUploadAllowed(payload, uploadAccept)) {
    return Effect.fail(
      new AssetUploadInvalid({ message: "Unsupported file type" }),
    );
  }
  if (!/^[a-f\d]{64}$/i.test(payload.checksum)) {
    return Effect.fail(
      new AssetUploadInvalid({
        message: "Checksum must be a SHA-256 hex digest",
      }),
    );
  }
  return Effect.void;
};

const sha256 = (bytes: Uint8Array) =>
  Digest.Digest.use((digest) => digest.digestHex(Digest.sha256, bytes)).pipe(
    Effect.provide(Digest.layerWebCrypto),
  );

const resolveOptions = (options: AssetsOptions) => ({
  ...defaultAssetProcessingOptions,
  ...options,
  extraction: {
    ...defaultAssetProcessingOptions.extraction,
    ...options.extraction,
    chunking: {
      ...defaultAssetProcessingOptions.extraction.chunking,
      ...options.extraction?.chunking,
    },
  },
});

const make = (
  options: ReturnType<typeof resolveOptions>,
  scanner?: ClamAV["Service"],
) =>
  Effect.gen(function* () {
    const random = yield* SecureRandom.SecureRandom.pipe(
      Effect.provide(SecureRandom.layerWebCrypto),
    );
    yield* Schema.decodeEffect(AssetProcessingLimitsSchema)(options);
    const sql = yield* SqlClient.SqlClient;
    const bucket = yield* (
      options.bucket === undefined
        ? Config.NonEmptyString("S3_BUCKET")
        : Schema.decodeUnknownEffect(Schema.NonEmptyString)(options.bucket)
    );
    const s3Context = yield* Effect.context<
      Credentials | HttpClient.HttpClient
    >();
    const region = Context.getOrUndefined(s3Context, Region);
    const s3 = Effect.provideContext(
      s3Context.pipe(
        Context.pick(Credentials, Endpoint, HttpClient.HttpClient),
        // Presigning expects a Region service, but providers like R2 only
        // put their signing region on the resolved credentials.
        Context.add(
          Region,
          region ??
            Context.get(s3Context, Credentials).pipe(
              Effect.map(({ region }) => region),
            ),
        ),
      ),
    );
    const object = (key: string) => ({ Bucket: bucket, Key: key });
    const readObjectBytes = (key: string) =>
      S3.getObject(object(key)).pipe(
        s3,
        Effect.flatMap(({ Body }) => Stream.runCollect(Body ?? Stream.empty)),
        Effect.map((chunks) => {
          const bytes = new Uint8Array(
            chunks.reduce((size, chunk) => size + chunk.byteLength, 0),
          );
          let offset = 0;
          for (const chunk of chunks) {
            bytes.set(chunk, offset);
            offset += chunk.byteLength;
          }
          return bytes;
        }),
      );
    const semaphore = yield* Semaphore.make(options.concurrency);

    const { list, query, stats, readAsset, lockAsset } = makeAssetCatalog(sql);
    const readProcessing = SqlSchema.findOneOption({
      Request: AssetProcessingIdSchema,
      Result: AssetProcessingSchema,
      execute: ({ processingId }) =>
        sql`SELECT * FROM asset_processings WHERE id = ${processingId}`,
    });

    const failProcessing = Effect.fn("Assets.failProcessing")(function* (
      processingId: string,
      failure: string,
    ) {
      yield* sql`UPDATE asset_processings SET status = 'failed', failure = ${failure}, completed_at = ${new Date()} WHERE id = ${processingId} AND status IN ('pending', 'running')`;
    });

    const startProcessing = Effect.fn("Assets.startProcessing")(function* (
      asset: typeof AssetRowSchema.Type,
    ) {
      if (!PROCESSABLE_MIME_TYPES.has(asset.mimeType)) return;
      const candidateId = yield* random.uuidV7();
      const processing = yield* SqlSchema.findOne({
        Request: AssetRowSchema,
        Result: AssetProcessingSchema,
        execute: (asset) => sql`
          INSERT INTO asset_processings (id, asset_id, checksum, filename, mime_type, processor_version)
          VALUES (${candidateId}, ${asset.id}, ${asset.checksum}, ${asset.name}, ${asset.mimeType}, ${options.processorVersion})
          ON CONFLICT (asset_id, checksum, filename, mime_type, processor_version)
          DO UPDATE SET status = asset_processings.status RETURNING *
        `,
      })(asset);
      if (processing.status !== "pending") return;

      yield* ProcessAssetDocumentV2.execute(
        { processingId: processing.id },
        { discard: true },
      ).pipe(
        Effect.catchCause((cause) =>
          failProcessing(processing.id, String(cause)).pipe(
            Effect.andThen(
              Effect.logError("Failed to enqueue asset processing", {
                assetId: asset.id,
                processingId: processing.id,
              }),
            ),
          ),
        ),
      );
    });

    const prepareUpload = Effect.fn("Assets.prepareUpload")(function* ({
      organizationId,
      payload,
      stage,
    }: {
      organizationId: string;
      payload: AssetUploadPayload;
      stage: boolean;
    }) {
      yield* validateUpload(payload, options.uploadAccept);
      if (payload.assetId) {
        const asset = yield* readAsset({
          organizationId,
          assetId: payload.assetId,
        });
        if (Option.isNone(asset))
          return yield* new AssetNotFound({ assetId: payload.assetId });
      }

      // Upload capabilities remain opaque and unpredictable.
      const uploadToken = yield* random.uuidV4();
      const objectKey = stage
        ? stagingKey({ organizationId, uploadToken })
        : `organizations/${organizationId}/uploads/${uploadToken}`;
      return {
        uploadToken,
        uploadUrl: yield* presignS3Url({
          bucket,
          key: objectKey,
          method: "PUT",
          contentType: payload.mimeType,
          expiresIn: 900,
        }).pipe(s3),
        contentType: payload.mimeType,
      };
    });

    const createUpload = (input: {
      organizationId: string;
      payload: AssetUploadPayload;
    }) => prepareUpload({ ...input, stage: Boolean(scanner) });

    const beginUpload = Effect.fn("Assets.beginUpload")(function* ({
      organizationId,
      createdBy,
      payload,
    }: {
      organizationId: string;
      createdBy: string;
      payload: AssetUploadPayload;
    }) {
      const upload = yield* prepareUpload({
        organizationId,
        payload,
        stage: true,
      });
      yield* sql.withTransaction(
        Effect.gen(function* () {
          yield* sql`DELETE FROM asset_upload_intents WHERE expires_at <= now()`;
          yield* sql`INSERT INTO asset_upload_intents
            (upload_token, organization_id, actor_id, payload, malware_required)
          VALUES (${upload.uploadToken}, ${organizationId}, ${createdBy}, ${JSON.stringify(payload)}::jsonb,
            ${Boolean(scanner)})`;
        }),
      );
      return upload;
    });

    const getUploadIntent = Effect.fn("Assets.getUploadIntent")(function* ({
      organizationId,
      createdBy,
      uploadToken,
    }: typeof AssetUploadScanKey.Type) {
      const rows = yield* sql<{
        payload: unknown;
      }>`SELECT payload FROM asset_upload_intents
        WHERE organization_id = ${organizationId}
          AND actor_id = ${createdBy}
          AND upload_token = ${uploadToken}
          AND expires_at > now()`;
      if (!rows[0])
        return yield* new AssetUploadInvalid({
          message: "Upload was not found or has expired",
        });
      return yield* Schema.decodeUnknownEffect(AssetUploadPayloadSchema)(
        rows[0].payload,
      );
    });

    const completeUpload = Effect.fn("Assets.completeUpload")(function* ({
      organizationId,
      createdBy,
      payload,
    }: {
      organizationId: string;
      createdBy: string;
      payload: AssetUploadCompletionPayload;
    }) {
      if (scanner)
        return yield* new AssetUploadInvalid({
          message: "This project requires scanned upload finalization",
        });
      yield* validateUpload(payload, options.uploadAccept);
      yield* Schema.decodeUnknownEffect(AssetUploadCompletionPayloadSchema)(
        payload,
      );
      const objectKey = `organizations/${organizationId}/uploads/${payload.uploadToken}`;
      const bytes = yield* readObjectBytes(objectKey);
      if (bytes.byteLength !== payload.byteSize) {
        yield* S3.deleteObject(object(objectKey)).pipe(s3, Effect.ignore);
        return yield* new AssetUploadInvalid({
          message: `Uploaded file size mismatch: expected ${payload.byteSize} bytes, stored ${bytes.byteLength} bytes`,
        });
      }
      const checksum = yield* sha256(bytes);
      if (checksum !== payload.checksum.toLowerCase()) {
        yield* S3.deleteObject(object(objectKey)).pipe(s3, Effect.ignore);
        return yield* new AssetUploadInvalid({
          message: `Uploaded file checksum mismatch: expected ${payload.checksum.toLowerCase()}, stored ${checksum}`,
        });
      }

      const values = {
        objectKey,
        name: payload.name,
        mimeType: payload.mimeType,
        byteSize: payload.byteSize,
        checksum: payload.checksum.toLowerCase(),
        updatedAt: new Date(),
      };
      const replacementAssetId = payload.assetId;
      const completion = replacementAssetId
        ? yield* sql.withTransaction(
            Effect.gen(function* () {
              const existing = yield* lockAsset({
                organizationId,
                assetId: replacementAssetId,
              });
              if (Option.isNone(existing)) return undefined;
              const completed = yield* SqlSchema.findOne({
                Request: AssetRequestSchema,
                Result: AssetRowSchema,
                execute: ({ organizationId, assetId }) =>
                  sql`UPDATE assets SET ${sql.update(values)} WHERE id = ${assetId} AND organization_id = ${organizationId} RETURNING *`,
              })({ organizationId, assetId: replacementAssetId });
              return { completed, previousObjectKey: existing.value.objectKey };
            }),
          )
        : yield* SqlSchema.findOne({
            Request: AssetOrganizationRequestSchema,
            Result: AssetRowSchema,
            execute: ({ organizationId }) =>
              sql`INSERT INTO assets ${sql.insert({ ...values, organizationId, createdBy })} RETURNING *`,
          })({ organizationId }).pipe(
            Effect.map((completed) => ({
              completed,
              previousObjectKey: undefined,
            })),
          );
      if (!completion) {
        yield* S3.deleteObject(object(objectKey)).pipe(s3, Effect.ignore);
        return payload.assetId
          ? yield* new AssetNotFound({ assetId: payload.assetId })
          : yield* Effect.die("Asset completion returned no row");
      }
      if (
        completion.previousObjectKey &&
        completion.previousObjectKey !== objectKey
      ) {
        yield* S3.deleteObject(object(completion.previousObjectKey)).pipe(
          s3,
          Effect.ignore,
        );
      }
      yield* startProcessing(completion.completed);
      return completion.completed;
    });

    type ScanKey = typeof AssetUploadScanKey.Type;
    type Finalization = typeof AssetUploadFinalization.Type;
    const uploadStatus = (
      uploadToken: string,
      status: typeof AssetUploadScanStatus.Type.status,
      assetId: string | null = null,
    ): typeof AssetUploadScanStatus.Type => ({ uploadToken, status, assetId });

    const readUploadPublication = SqlSchema.findOneOption({
      Request: AssetUploadPublicationRequest,
      Result: AssetUploadPublication,
      execute: ({ organizationId, uploadToken }) =>
        sql`SELECT execution_id, asset_id FROM asset_upload_publications
            WHERE organization_id = ${organizationId} AND upload_token = ${uploadToken}`,
    });

    const readFinalization = SqlSchema.findOneOption({
      Request: AssetUploadScanKey,
      Result: Schema.Struct({
        malwareRequired: Schema.Boolean,
        phase: AssetUploadPhase,
      }).annotate({ identifier: "AssetUploadFinalizationState" }),
      execute: ({ organizationId, createdBy, uploadToken }) =>
        sql`SELECT malware_required, phase FROM asset_upload_intents
          WHERE organization_id = ${organizationId} AND actor_id = ${createdBy}
            AND upload_token = ${uploadToken}`,
    });

    const getUploadScan = Effect.fn("Assets.getUploadScan")(function* (
      input: ScanKey,
    ) {
      const key = yield* Schema.decodeUnknownEffect(AssetUploadScanKey)(input);
      const finalization = Option.getOrUndefined(yield* readFinalization(key));
      const id = yield* FinalizeAssetUploadV1.executionId(key);
      const receipt = yield* readUploadPublication(key);
      if (Option.isSome(receipt) && receipt.value.executionId === id)
        return uploadStatus(
          key.uploadToken,
          "published",
          receipt.value.assetId,
        );
      const result = yield* FinalizeAssetUploadV1.poll(id);
      // The engine returns None for both an unfinished run and an unknown ID.
      if (Option.isNone(result) || result.value._tag !== "Complete")
        return {
          ...uploadStatus(key.uploadToken, "pending"),
          ...(finalization ? { phase: finalization.phase } : {}),
        } satisfies typeof AssetUploadProgressSchema.Type;
      return Exit.isSuccess(result.value.exit)
        ? result.value.exit.value
        : uploadStatus(key.uploadToken, "failed");
    });

    const queueUploadScan = Effect.fn("Assets.queueUploadScan")(function* ({
      organizationId,
      createdBy,
      payload,
    }: {
      organizationId: string;
      createdBy: string;
      payload: AssetUploadCompletionPayload;
    }) {
      const { uploadToken, ...file } = yield* Schema.decodeUnknownEffect(
        AssetUploadCompletionPayloadSchema,
      )(payload);
      yield* validateUpload(file, options.uploadAccept);
      const key = yield* Schema.decodeUnknownEffect(AssetUploadScanKey)({
        organizationId,
        createdBy,
        uploadToken,
      });
      const finalization = Option.getOrUndefined(yield* readFinalization(key));
      if (!scanner && finalization?.malwareRequired !== false)
        return yield* new AssetUploadInvalid({
          message: "Scanned uploads are not configured",
        });
      const status = yield* getUploadScan(key);
      if (status.status !== "pending") return status;

      const exists = yield* S3.headObject(object(stagingKey(key))).pipe(
        s3,
        Effect.as(true),
        Effect.catchTag("NotFound", () => Effect.succeed(false)),
      );
      if (!exists)
        return yield* new AssetUploadInvalid({
          message:
            "No staged file found; complete the upload before requesting a scan",
        });
      const replacement = payload.assetId
        ? yield* readAsset({ organizationId, assetId: payload.assetId })
        : Option.none();
      yield* FinalizeAssetUploadV1.execute(
        {
          ...key,
          request: {
            payload: file,
            // The stable upload UUID is the row ID for new scanned assets.
            assetId: file.assetId ?? uploadToken,
            previousObjectKey: Option.getOrUndefined(replacement)?.objectKey,
          },
        },
        { discard: true },
      );
      return status;
    });

    const scanSlots = yield* Semaphore.make(2);
    const readVerifiedUpload = Effect.fn("Assets.readVerifiedUpload")(
      function* (key: ScanKey, payload: typeof AssetUploadPayloadSchema.Type) {
        yield* validateUpload(payload, options.uploadAccept);
        const bytes = new Uint8Array(payload.byteSize);
        let offset = 0;
        yield* S3.getObject(object(stagingKey(key))).pipe(
          s3,
          Effect.flatMap(({ Body }) =>
            (Body ?? Stream.empty).pipe(
              Stream.runForEachWhile((chunk) =>
                Effect.sync(() => {
                  const start = offset;
                  offset += chunk.length;
                  if (offset > bytes.length) return false;
                  bytes.set(chunk, start);
                  return true;
                }),
              ),
            ),
          ),
          Effect.timeout("60 seconds"),
        );
        if (
          offset !== bytes.length ||
          (yield* sha256(bytes)) !== payload.checksum.toLowerCase()
        )
          return Option.none();
        return Option.some(bytes);
      },
    );
    const validateAndPublishUpload = Effect.fn(
      "Assets.validateAndPublishUpload",
    )(
      function* (key: ScanKey, request: Finalization, executionId: string) {
        const finalization = Option.getOrUndefined(
          yield* readFinalization(key),
        );
        if (!scanner && finalization?.malwareRequired !== false)
          return yield* Effect.fail("ClamAV layer is not configured");
        const { organizationId, createdBy, uploadToken } = key;
        const { payload, assetId, previousObjectKey } = request;
        const objectKey = scannedKey(organizationId, executionId);
        const scope = { organizationId, assetId };
        const invalid = uploadStatus(uploadToken, "invalid");
        const published = uploadStatus(uploadToken, "published", assetId);
        const receiptStatus = (receipt: typeof AssetUploadPublication.Type) =>
          receipt.executionId === executionId
            ? uploadStatus(uploadToken, "published", receipt.assetId)
            : invalid;
        yield* validateUpload(payload, options.uploadAccept);
        const receipt = yield* readUploadPublication(key);
        if (Option.isSome(receipt)) return receiptStatus(receipt.value);
        const current = Option.getOrUndefined(yield* readAsset(scope));
        const canPublish = (currentKey: string | undefined) =>
          payload.assetId
            ? previousObjectKey !== undefined &&
              currentKey === previousObjectKey
            : currentKey === undefined;
        if (!canPublish(current?.objectKey)) return invalid;

        const verified = yield* readVerifiedUpload(key, payload);
        if (Option.isNone(verified)) return invalid;
        const bytes = verified.value;
        const checksum = payload.checksum.toLowerCase();

        if (scanner) {
          if (finalization)
            yield* sql`UPDATE asset_upload_intents SET phase = 'scanning-malware'
              WHERE upload_token = ${uploadToken} AND organization_id = ${organizationId}
                AND actor_id = ${createdBy}`;
          const verdict = yield* scanner.scan({ bytes });
          if (verdict._tag !== "Clean")
            return uploadStatus(
              uploadToken,
              verdict._tag === "Detected" ? "rejected" : "unscannable",
            );
        }

        // Publish only this verified buffer, also scanned when required. No file bytes enter workflow history.
        const values = {
          objectKey,
          checksum,
          name: payload.name,
          mimeType: payload.mimeType,
          byteSize: payload.byteSize,
          updatedAt: new Date(),
        };
        const result = yield* sql.withTransaction(
          Effect.gen(function* () {
            // Serialize publication for this token, even across actors or targets.
            yield* sql`SELECT pg_advisory_xact_lock(hashtextextended(${JSON.stringify(
              [
                "asset-upload-publication",
                organizationId,
                uploadToken.toLowerCase(),
              ],
            )}, 0))`;
            const committed = yield* readUploadPublication(key);
            if (Option.isSome(committed)) return receiptStatus(committed.value);
            const locked = Option.getOrUndefined(yield* lockAsset(scope));
            if (!canPublish(locked?.objectKey)) return invalid;
            if (payload.assetId) {
              yield* sql`UPDATE assets SET ${sql.update(values)}
                      WHERE organization_id = ${organizationId} AND id = ${assetId}`;
            } else {
              const inserted = yield* sql<{
                id: string;
              }>`INSERT INTO assets ${sql.insert({
                ...values,
                id: assetId,
                organizationId,
                createdBy,
              })} ON CONFLICT (id) DO NOTHING RETURNING id`;
              if (!inserted.length) return invalid;
            }
            yield* S3.putObject({
              ...object(objectKey),
              Body: bytes,
              ContentLength: bytes.byteLength,
              ContentType: payload.mimeType,
            }).pipe(s3, Effect.timeout("60 seconds"));
            yield* sql`INSERT INTO asset_upload_publications ${sql.insert({
              organizationId,
              uploadToken,
              executionId,
              assetId,
            })}`;
            return published;
          }),
        );
        return result;
      },
      (effect) => scanSlots.withPermit(effect),
    );

    const processScannedUpload = Effect.fn("Assets.processScannedUpload")(
      function* (
        organizationId: string,
        request: Finalization,
        executionId: string,
      ) {
        const asset = yield* readAsset({
          organizationId,
          assetId: request.assetId,
        });
        if (
          Option.isSome(asset) &&
          asset.value.objectKey === scannedKey(organizationId, executionId)
        ) {
          if (
            request.previousObjectKey &&
            request.previousObjectKey !== asset.value.objectKey
          )
            yield* S3.deleteObject(object(request.previousObjectKey)).pipe(
              s3,
              Effect.timeout("30 seconds"),
              Effect.ignore,
            );
          yield* startProcessing(asset.value);
        }
      },
    );

    const download = Effect.fn("Assets.download")(function* ({
      organizationId,
      assetId,
    }: {
      organizationId: string;
      assetId: string;
    }) {
      const found = yield* readAsset({ organizationId, assetId });
      if (Option.isNone(found)) return yield* new AssetNotFound({ assetId });
      const asset = found.value;
      return {
        url: yield* presignS3Url({
          bucket,
          key: asset.objectKey,
          method: "GET",
          expiresIn: 900,
        }).pipe(s3),
      };
    });

    const downloadAttachment = Effect.fn("Assets.downloadAttachment")(
      function* ({
        organizationId,
        assetId,
      }: {
        organizationId: string;
        assetId: string;
      }) {
        const found = yield* readAsset({ organizationId, assetId });
        if (Option.isNone(found)) return yield* new AssetNotFound({ assetId });
        const { Body } = yield* S3.getObject(
          object(found.value.objectKey),
        ).pipe(s3);
        return {
          name: found.value.name,
          body: Stream.toReadableStream(
            (Body ?? Stream.empty).pipe(
              Stream.map((chunk) => new Uint8Array(chunk)),
            ),
          ),
        };
      },
    );

    const readText = Effect.fn("Assets.readText")(function* ({
      organizationId,
      assetId,
      maxBytes,
    }: {
      organizationId: string;
      assetId: string;
      maxBytes: number;
    }) {
      const found = yield* readAsset({ organizationId, assetId });
      if (Option.isNone(found) || maxBytes <= 0) return undefined;
      const asset = found.value;
      const foundProcessing = yield* SqlSchema.findOneOption({
        Request: AssetRowSchema,
        Result: AssetProcessingSchema,
        execute: (asset) =>
          sql`SELECT * FROM asset_processings WHERE asset_id = ${asset.id} AND checksum = ${asset.checksum} AND filename = ${asset.name} AND mime_type = ${asset.mimeType} AND processor_version = ${options.processorVersion} LIMIT 1`,
      })(asset);
      if (
        Option.isNone(foundProcessing) ||
        foundProcessing.value.status === "pending"
      ) {
        yield* startProcessing(asset);
        return undefined;
      }
      const processing = foundProcessing.value;
      if (processing.status !== "completed") return undefined;
      if (processing.content === null) return undefined;
      return {
        id: asset.id,
        name: asset.name,
        mimeType: asset.mimeType,
        ...limitTextBytes(processing.content, maxBytes),
      };
    });

    const retrieval = yield* makeRetrieval({
      processorVersion: options.processorVersion,
      startProcessing,
    });

    const extractForWorkflow = Effect.fn("Assets.extractForWorkflow")(
      function* (processingId: string) {
        const processing = yield* readProcessing({ processingId });
        if (Option.isNone(processing))
          return yield* Effect.fail("Asset processing not found");
        const asset = yield* SqlSchema.findOneOption({
          Request: AssetProcessingSchema,
          Result: AssetRowSchema,
          execute: ({ assetId }) =>
            sql`SELECT * FROM assets WHERE id = ${assetId}`,
        })(processing.value);
        if (Option.isNone(asset))
          return yield* Effect.fail("Asset processing not found");
        const row = { processing: processing.value, asset: asset.value };
        if (
          row.asset.checksum !== row.processing.checksum ||
          row.asset.name !== row.processing.filename ||
          row.asset.mimeType !== row.processing.mimeType ||
          row.processing.processorVersion !== options.processorVersion
        ) {
          return yield* Effect.fail("Asset changed before processing started");
        }
        const running = yield* SqlSchema.findOneOption({
          Request: AssetProcessingIdSchema,
          Result: AssetProcessingSchema,
          execute: ({ processingId }) =>
            sql`UPDATE asset_processings SET status = 'running', started_at = ${new Date()}, failure = NULL WHERE id = ${processingId} AND status = 'pending' RETURNING *`,
        })({ processingId });
        if (Option.isNone(running) && row.processing.status !== "running") {
          return yield* Effect.fail(
            `Cannot process an asset in ${row.processing.status} state`,
          );
        }
        if (row.asset.byteSize > options.maxInputBytes) {
          return yield* Effect.fail(
            "Document exceeds the extraction size limit",
          );
        }
        const bytes = yield* readObjectBytes(row.asset.objectKey).pipe(
          Effect.mapError((error) => error.message),
        );
        if (bytes.byteLength > options.maxInputBytes)
          return yield* Effect.fail(
            "Document exceeds the extraction size limit",
          );

        const output = yield* semaphore.withPermit(
          Effect.tryPromise({
            try: () =>
              extract(
                {
                  kind: ExtractInputKind.Bytes,
                  bytes,
                  filename: row.asset.name,
                  mimeType: row.asset.mimeType,
                },
                options.extraction,
              ),
            catch: (cause) =>
              new AssetExtractionFailed({
                message:
                  cause instanceof Error
                    ? cause.message
                    : "Document extraction failed",
              }),
          }),
        );
        const document = output.results?.[0];
        if (!document?.content)
          return yield* new AssetExtractionFailed({
            message:
              output.errors?.[0]?.message ??
              "Document extraction returned no readable content",
          });
        const extracted = {
          content: document.content,
          contentByteSize: new TextEncoder().encode(document.content)
            .byteLength,
          truncated: false,
        };
        if (extracted.contentByteSize > options.maxOutputBytes)
          return yield* new AssetExtractionFailed({
            message:
              "Extracted document exceeds the output size limit; no partial text was stored",
          });
        const chunks = contextualizeChunks(document.chunks ?? []);
        return yield* Schema.decodeEffect(AssetIndexedTextSchema)({
          ...extracted,
          chunks,
        }).pipe(
          Effect.mapError(
            () =>
              new AssetExtractionFailed({
                message:
                  "Extraction did not produce valid bounded searchable chunks",
              }),
          ),
        );
      },
    );

    const persistProcessing = Effect.fn("Assets.persistProcessing")(function* (
      processingId: string,
      extracted: typeof AssetIndexedTextSchema.Type,
    ) {
      const found = yield* readProcessing({ processingId });
      if (Option.isNone(found))
        return yield* Effect.fail("Asset processing not found");
      const asset = yield* SqlSchema.findOneOption({
        Request: AssetProcessingSchema,
        Result: AssetRowSchema,
        execute: ({ assetId }) =>
          sql`SELECT * FROM assets WHERE id = ${assetId}`,
      })(found.value);
      if (Option.isNone(asset))
        return yield* Effect.fail("Asset processing not found");
      const processing = {
        processing: found.value,
        checksum: asset.value.checksum,
      };
      if (processing.processing.status === "completed") return;
      if (extracted.truncated)
        return yield* Effect.fail(
          "Refusing to persist incomplete extracted text",
        );
      if (
        processing.processing.status !== "running" ||
        processing.checksum !== processing.processing.checksum
      ) {
        return yield* Effect.fail("Asset changed while processing");
      }
      yield* sql.withTransaction(
        Effect.gen(function* () {
          // Lock the asset before the processing record, matching replacement's lock order.
          const [asset] = yield* sql`SELECT id FROM assets
          WHERE id = ${processing.processing.assetId} AND checksum = ${processing.processing.checksum}
            AND name = ${processing.processing.filename} AND mime_type = ${processing.processing.mimeType}
          FOR UPDATE`;
          if (
            !asset ||
            processing.processing.processorVersion !== options.processorVersion
          )
            return yield* Effect.fail("Asset changed while processing");
          const [current] =
            yield* sql`SELECT id FROM asset_processings WHERE id = ${processingId} AND status = 'running' FOR UPDATE`;
          if (!current) return;
          const validated = yield* Schema.decodeEffect(AssetIndexedTextSchema)(
            extracted,
          );
          yield* sql`DELETE FROM asset_chunks WHERE processing_id = ${processingId}`;
          for (
            let offset = 0;
            offset < validated.chunks.length;
            offset += 100
          ) {
            const chunks = validated.chunks
              .slice(offset, offset + 100)
              .map((chunk) => ({ ...chunk, processingId }));
            if (Array.isArrayNonEmpty(chunks)) {
              yield* sql`INSERT INTO asset_chunks ${sql.insert(chunks)}`;
            }
          }
          yield* sql`UPDATE asset_processings SET status = 'completed', content = ${validated.content}, content_byte_size = ${validated.contentByteSize}, truncated = false, failure = NULL, completed_at = ${new Date()} WHERE id = ${processingId} AND status = 'running'`;
        }),
      );
    });

    const remove = Effect.fn("Assets.remove")(function* ({
      organizationId,
      assetId,
    }: {
      organizationId: string;
      assetId: string;
    }) {
      const asset = yield* sql.withTransaction(
        Effect.gen(function* () {
          const asset = yield* lockAsset({ organizationId, assetId });
          if (Option.isNone(asset))
            return yield* new AssetNotFound({ assetId });
          yield* sql`DELETE FROM assets WHERE id = ${assetId} AND organization_id = ${organizationId}`.pipe(
            Effect.mapError((error) =>
              error.reason._tag === "ConstraintError" &&
              Schema.is(PostgresForeignKeyViolationSchema)(error.reason.cause)
                ? new AssetInUse({ assetId })
                : error,
            ),
          );
          return asset.value;
        }),
      );
      yield* S3.deleteObject(object(asset.objectKey)).pipe(s3);
      return asset;
    });

    return {
      list,
      query,
      stats,
      createUpload,
      beginUpload,
      getUploadIntent,
      completeUpload,
      queueUploadScan,
      getUploadScan,
      validateAndPublishUpload,
      processScannedUpload,
      download,
      downloadAttachment,
      readText,
      ...retrieval,
      remove,
      extractForWorkflow: (processingId: string) =>
        extractForWorkflow(processingId).pipe(
          Effect.mapError((error) => String(error)),
        ),
      persistProcessing: (
        processingId: string,
        extracted: typeof AssetIndexedTextSchema.Type,
      ) =>
        persistProcessing(processingId, extracted).pipe(
          Effect.mapError((error) => String(error)),
        ),
      failProcessing: (processingId: string, failure: string) =>
        failProcessing(processingId, failure).pipe(
          Effect.mapError((error) => String(error)),
        ),
    };
  });

export class Assets extends Context.Service<
  Assets,
  Effect.Success<ReturnType<typeof make>>
>()("Assets") {
  static readonly apiLayer = (access: AssetsAuthorization = AssetsAccess) =>
    makeAssetsApiLayer(this, access);
  static readonly apiHandlers = (access: AssetsAuthorization = AssetsAccess) =>
    makeAssetsHandlers(this, access);

  static readonly layerWithoutMigrationsWith = (options: AssetsOptions) =>
    Layer.effect(this, make(resolveOptions(options)));

  static readonly layerWithoutMigrations = this.layerWithoutMigrationsWith({});

  static readonly layerWith = (options: AssetsOptions) =>
    this.layerWithoutMigrationsWith(options).pipe(
      Layer.provide(migrationsLayer),
    );

  static readonly layer = this.layerWith({});

  static readonly layerWithOptionsAndMalwareScanning = (
    options: AssetsOptions,
  ) =>
    Layer.effect(
      this,
      ClamAV.use((scanner) => make(resolveOptions(options), scanner)),
    ).pipe(Layer.provide(migrationsLayer));

  static readonly layerWithMalwareScanning =
    this.layerWithOptionsAndMalwareScanning({});
}
