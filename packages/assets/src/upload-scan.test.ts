import { Credentials } from "@distilled.cloud/s3/Credentials";
import { Endpoint } from "@distilled.cloud/s3/Endpoint";
import { PgClient } from "@effect/sql-pg";
import { describe, expect, it } from "@effect/vitest";
import { ClamAV, ClamAVError } from "@krak-stack/registry/clamav";
import {
  Config,
  Context,
  Deferred,
  Effect,
  Fiber,
  Layer,
  Option,
  Redacted,
} from "effect";
import { FetchHttpClient } from "effect/http";
import { TestClock } from "effect/testing";
import { SqlClient } from "effect/sql";
import { WorkflowEngine } from "effect/workflow";
import { afterEach, beforeEach, vi } from "vitest";
import { Assets } from "./index.js";
import { FinalizeAssetUploadV1 } from "./workflow.js";
import { assetUploadScanWorkflowLayer } from "./workflows.js";

const database = PgClient.layerConfig({
  url: Config.Redacted("TEST_DATABASE_URL"),
  transformQueryNames: Config.succeed((name) =>
    name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`),
  ),
  transformResultNames: Config.succeed((name) =>
    name.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()),
  ),
  transformJson: Config.succeed(false),
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("Assets malware gate", () => {
  beforeEach(() => {
    vi.stubEnv("S3_BUCKET", "assets");
  });
  afterEach(() => vi.unstubAllEnvs());

  it.effect(
    "publishes the scanned snapshot once and preserves it after failed replacements",
    () => {
      const objects = new Map<string, Uint8Array<ArrayBuffer>>();
      let stalledKey: string | undefined;
      const requestStarted = Promise.withResolvers<void>();
      const keyFromUrl = (url: URL) =>
        decodeURIComponent(url.pathname.slice("/assets/".length));
      const fetchS3 = Object.assign(
        async (...[input, init]: Parameters<typeof fetch>) => {
          const request = new Request(input, init);
          const url = new URL(request.url);
          expect(url.origin).toBe("https://storage.example.test");
          expect(url.pathname).toMatch(/^\/assets\//);
          expect(request.headers.get("authorization")).toContain("/auto/s3/");
          expect(request.headers.get("x-amz-security-token")).toBe(
            "test-token",
          );
          const key = keyFromUrl(url);
          const object = objects.get(key);
          switch (request.method) {
            case "HEAD":
              return new Response(null, { status: object ? 200 : 404 });
            case "GET":
              if (key === stalledKey) {
                requestStarted.resolve();
                return new Promise<Response>((_, reject) => {
                  request.signal.addEventListener(
                    "abort",
                    () => reject(request.signal.reason),
                    { once: true },
                  );
                });
              }
              return new Response(object, { status: object ? 200 : 404 });
            case "PUT":
              objects.set(key, new Uint8Array(await request.arrayBuffer()));
              return new Response(null);
            case "DELETE":
              objects.delete(key);
              return new Response(null, { status: 204 });
            default:
              throw new Error(`Unexpected S3 method: ${request.method}`);
          }
        },
        { preconnect: () => {} },
      );
      const bytes = Uint8Array.of(1, 2, 3);
      let staging = "";
      let mode: "clean" | "detected" | "offline" = "clean";
      let scanCount = 0;
      const firstScanStarted = Promise.withResolvers<void>();
      const releaseFirstScan = Promise.withResolvers<void>();
      const scanner = ClamAV.layerTest({
        ping: () => Effect.void,
        scan: ({ bytes: scanned }) =>
          Effect.suspend(() => {
            expect(scanned).toEqual(bytes);
            scanCount++;
            if (mode === "offline")
              return Effect.fail(new ClamAVError({ reason: "Unavailable" }));
            objects.set(staging, Uint8Array.of(9, 9, 9));
            const verdict = Effect.succeed(
              mode === "detected"
                ? ({ _tag: "Detected", signature: "test" } as const)
                : ({ _tag: "Clean" } as const),
            );
            if (scanCount !== 1) return verdict;
            firstScanStarted.resolve();
            return Effect.promise(() => releaseFirstScan.promise).pipe(
              Effect.andThen(verdict),
            );
          }),
      });
      // Match R2.layerS3(): credentials and endpoint, without a Region layer.
      const s3Layer = Layer.mergeAll(
        Layer.succeed(
          Credentials,
          Effect.succeed({
            accessKeyId: Redacted.make("test-access-key"),
            secretAccessKey: Redacted.make("test-secret-key"),
            sessionToken: Redacted.make("test-token"),
            region: "auto",
          }),
        ),
        Layer.succeed(Endpoint, Effect.succeed("https://storage.example.test")),
        FetchHttpClient.layer,
      );
      const dependencies = Layer.mergeAll(database, scanner, s3Layer);
      const assetsLayer = Assets.layerWithMalwareScanning.pipe(
        Layer.flatMap((layer) =>
          Layer.effectContext(
            Effect.gen(function* () {
              const assets = Context.get(layer, Assets);
              const processingStarted = yield* Deferred.make<void>();
              const releaseProcessing = yield* Deferred.make<void>();
              return Context.add(
                Context.add(Context.empty(), TestProcessing, {
                  processingStarted,
                  releaseProcessing,
                }),
                Assets,
                {
                  ...assets,
                  processScannedUpload: (...args) =>
                    Deferred.succeed(processingStarted, undefined).pipe(
                      Effect.andThen(Deferred.await(releaseProcessing)),
                      Effect.andThen(assets.processScannedUpload(...args)),
                    ),
                },
              );
            }),
          ),
        ),
        Layer.provideMerge(dependencies),
      );
      const runtime = assetUploadScanWorkflowLayer.pipe(
        Layer.provideMerge(assetsLayer),
        Layer.provideMerge(WorkflowEngine.layerMemory),
      );
      const plainRuntime = assetUploadScanWorkflowLayer.pipe(
        Layer.provideMerge(
          Assets.layer.pipe(
            Layer.provide(s3Layer),
            Layer.provideMerge(database),
          ),
        ),
        Layer.provideMerge(WorkflowEngine.layerMemory),
      );
      return Effect.scoped(
        Effect.gen(function* () {
          const assets = yield* Assets;
          const { processingStarted, releaseProcessing } =
            yield* TestProcessing;
          const sql = yield* SqlClient.SqlClient;
          const organizationId = crypto.randomUUID();
          const createdBy = "test-actor";
          expect(yield* assets.stats({ organizationId })).toEqual({
            assetCount: 0,
            storageUsedBytes: 0,
          });
          yield* Effect.addFinalizer(() =>
            Effect.gen(function* () {
              yield* sql`DELETE FROM assets WHERE organization_id = ${organizationId}`;
              yield* sql`DELETE FROM asset_upload_publications WHERE organization_id = ${organizationId}`;
              yield* sql`DELETE FROM asset_upload_intents WHERE organization_id = ${organizationId}`;
            }).pipe(Effect.orDie),
          );
          const checksum = Buffer.from(
            yield* Effect.promise(() => crypto.subtle.digest("SHA-256", bytes)),
          ).toString("hex");
          const base = {
            name: "image.png",
            mimeType: "image/png",
            byteSize: 3,
            checksum,
          };
          const stage = (assetId?: string) =>
            Effect.gen(function* () {
              const payload = { ...base, assetId };
              const upload = yield* assets.beginUpload({
                organizationId,
                createdBy,
                payload,
              });
              const url = new URL(upload.uploadUrl);
              expect(url.searchParams.get("X-Amz-Expires")).toBe("900");
              expect(url.searchParams.get("X-Amz-SignedHeaders")).toBe(
                "content-type;host",
              );
              staging = keyFromUrl(url);
              const request = {
                organizationId,
                createdBy,
                payload: { ...payload, uploadToken: upload.uploadToken },
              };
              expect(
                yield* assets.completeUpload(request).pipe(Effect.flip),
              ).toMatchObject({ _tag: "AssetUploadInvalid" });
              return {
                key: {
                  organizationId,
                  createdBy,
                  uploadToken: upload.uploadToken,
                },
                request,
                stagedKey: staging,
              };
            });
          const queue = (assetId?: string) =>
            Effect.gen(function* () {
              const staged = yield* stage(assetId);
              objects.set(staging, bytes);
              yield* assets.queueUploadScan(staged.request);
              return staged;
            });
          const waitForStatus = (
            key: Parameters<typeof assets.getUploadScan>[0],
          ) =>
            assets.getUploadScan(key).pipe(
              Effect.repeat({
                until: (result) => result.status !== "pending",
              }),
            );
          const missing = yield* stage();
          const missingExecutionId = yield* FinalizeAssetUploadV1.executionId(
            missing.key,
          );
          expect(
            (yield* assets.queueUploadScan(missing.request).pipe(Effect.flip))
              ._tag,
          ).toBe("AssetUploadInvalid");
          expect(yield* FinalizeAssetUploadV1.poll(missingExecutionId)).toEqual(
            Option.none(),
          );
          const stalled = yield* stage();
          stalledKey = stalled.stagedKey;
          const stalledExecutionId = yield* FinalizeAssetUploadV1.executionId(
            stalled.key,
          );
          const scan = yield* assets
            .validateAndPublishUpload(
              stalled.key,
              { payload: base, assetId: stalled.key.uploadToken },
              stalledExecutionId,
            )
            .pipe(Effect.flip, Effect.forkChild);
          yield* Effect.promise(() => requestStarted.promise);
          yield* TestClock.adjust("60 seconds");
          expect(yield* Fiber.join(scan)).toMatchObject({
            _tag: "TimeoutError",
          });
          stalledKey = undefined;
          const wrongSize = yield* stage();
          objects.set(wrongSize.stagedKey, Uint8Array.of(1));
          expect(
            (yield* assets.queueUploadScan(wrongSize.request)).status,
          ).toBe("pending");
          expect((yield* waitForStatus(wrongSize.key)).status).toBe("invalid");
          expect(scanCount).toBe(0);
          expect(yield* assets.list({ organizationId })).toEqual([]);

          const { key, request, stagedKey } = yield* queue();
          yield* Effect.promise(() => firstScanStarted.promise);
          expect(yield* assets.getUploadScan(key)).toMatchObject({
            status: "pending",
            phase: "scanning-malware",
          });
          releaseFirstScan.resolve();
          yield* Deferred.await(processingStarted);
          const executionId = yield* FinalizeAssetUploadV1.executionId(key);
          expect(yield* FinalizeAssetUploadV1.poll(executionId)).toEqual(
            Option.none(),
          );
          const published = yield* assets.getUploadScan(key);
          expect(published.status).toBe("published");
          expect(yield* assets.stats({ organizationId })).toEqual({
            assetCount: 1,
            storageUsedBytes: bytes.byteLength,
          });
          yield* Deferred.succeed(releaseProcessing, undefined);
          expect(yield* assets.queueUploadScan(request)).toEqual(published);
          expect(
            yield* assets.getUploadScan({ ...key, createdBy: "someone-else" }),
          ).toEqual({
            uploadToken: key.uploadToken,
            status: "pending",
            assetId: null,
          });
          const rows = yield* assets.list({ organizationId });
          expect(rows).toHaveLength(1);
          const [asset] = rows;
          expect(asset.objectKey).not.toBe(staging);
          expect(objects.get(asset.objectKey)).toEqual(bytes);
          expect(objects.get(staging)).toEqual(Uint8Array.of(9, 9, 9));
          const original = { payload: base, assetId: asset.id };
          expect(
            yield* assets.validateAndPublishUpload(key, original, executionId),
          ).toEqual(published);
          expect(scanCount).toBe(1);

          mode = "offline";
          const { key: replacement } = yield* queue(asset.id);
          yield* Effect.sync(() => scanCount).pipe(
            Effect.repeat({ until: (count) => count === 2 }),
          );
          expect((yield* assets.getUploadScan(replacement)).status).toBe(
            "pending",
          );
          expect(
            keyFromUrl(
              new URL(
                (yield* assets.download({ organizationId, assetId: asset.id }))
                  .url,
              ),
            ),
          ).toBe(asset.objectKey);

          mode = "detected";
          yield* TestClock.adjust("15 seconds");
          expect((yield* waitForStatus(replacement)).status).toBe("rejected");
          expect(
            keyFromUrl(
              new URL(
                (yield* assets.download({ organizationId, assetId: asset.id }))
                  .url,
              ),
            ),
          ).toBe(asset.objectKey);

          mode = "clean";
          const { key: newer } = yield* queue(asset.id);
          expect((yield* waitForStatus(newer)).status).toBe("published");
          const current = yield* assets.download({
            organizationId,
            assetId: asset.id,
          });
          expect(keyFromUrl(new URL(current.url))).not.toBe(asset.objectKey);
          expect(
            (yield* assets.validateAndPublishUpload(key, original, executionId))
              .status,
          ).toBe("published");
          const stale = {
            assetId: asset.id,
            payload: { ...base, assetId: asset.id },
            previousObjectKey: asset.objectKey,
          };
          const replacementExecutionId =
            yield* FinalizeAssetUploadV1.executionId(replacement);
          expect(
            (yield* assets.validateAndPublishUpload(
              replacement,
              stale,
              replacementExecutionId,
            )).status,
          ).toBe("invalid");
          expect(
            keyFromUrl(
              new URL(
                (yield* assets.download({ organizationId, assetId: asset.id }))
                  .url,
              ),
            ),
          ).toBe(keyFromUrl(new URL(current.url)));
          yield* assets.remove({ organizationId, assetId: asset.id });
          // The staging PUT can still be valid when the publish reply was lost.
          objects.set(stagedKey, bytes);
          expect(
            yield* assets.validateAndPublishUpload(key, original, executionId),
          ).toEqual(published);
          expect(yield* assets.list({ organizationId })).toEqual([]);
        }),
      ).pipe(
        Effect.provide(runtime),
        Effect.andThen(
          Effect.gen(function* () {
            const assets = yield* Assets;
            const sql = yield* SqlClient.SqlClient;
            const organizationId = crypto.randomUUID();
            const createdBy = "plain-layer-actor";
            yield* Effect.addFinalizer(() =>
              Effect.gen(function* () {
                yield* sql`DELETE FROM assets WHERE organization_id = ${organizationId}`;
                yield* sql`DELETE FROM asset_upload_publications WHERE organization_id = ${organizationId}`;
                yield* sql`DELETE FROM asset_upload_intents WHERE organization_id = ${organizationId}`;
              }).pipe(Effect.orDie),
            );
            const checksum = Buffer.from(
              yield* Effect.promise(() =>
                crypto.subtle.digest("SHA-256", bytes),
              ),
            ).toString("hex");
            const payload = {
              name: "plain.png",
              mimeType: "image/png",
              byteSize: bytes.length,
              checksum,
            };
            const upload = yield* assets.beginUpload({
              organizationId,
              createdBy,
              payload,
            });
            objects.set(keyFromUrl(new URL(upload.uploadUrl)), bytes);
            const key = {
              organizationId,
              createdBy,
              uploadToken: upload.uploadToken,
            };
            expect(
              yield* assets.queueUploadScan({
                organizationId,
                createdBy,
                payload: { ...payload, uploadToken: upload.uploadToken },
              }),
            ).toMatchObject({ status: "pending", phase: "verifying" });
            const published = yield* assets
              .getUploadScan(key)
              .pipe(
                Effect.repeat({ until: ({ status }) => status !== "pending" }),
              );
            expect(published).toMatchObject({
              status: "published",
              assetId: upload.uploadToken,
            });
            const [asset] = yield* assets.list({ organizationId });
            expect(objects.get(asset.objectKey)).toEqual(bytes);
          }).pipe(Effect.scoped, Effect.provide(plainRuntime)),
        ),
        Effect.provideService(FetchHttpClient.Fetch, fetchS3),
      );
    },
  );
});

class TestProcessing extends Context.Service<
  TestProcessing,
  {
    processingStarted: Deferred.Deferred<void>;
    releaseProcessing: Deferred.Deferred<void>;
  }
>()("assets-test/Processing") {}
