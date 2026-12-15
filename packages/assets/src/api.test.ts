import { expect, it } from "@effect/vitest";
import { Context, Effect, Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { CurrentActor, defineProjectAccess } from "@krak-stack/registry/access";
import { WorkflowEngine } from "effect/workflow";
import { AssetsAccess, type AssetsAuthorization } from "./access.js";
import { Assets } from "./index.js";
import {
  AssetNotFound,
  AssetUploadInvalid,
  type AssetPermission,
} from "./schema.js";

it.effect(
  "ships least-privilege roles and supports a deny-by-default custom matrix",
  () =>
    Effect.gen(function* () {
      const verified = {
        actor: {
          type: "apiKey",
          apiKeyId: "key",
          owner: { type: "organization", organizationId: "org" },
        },
        organizationId: "org",
        permissions: new Set([
          "courses:asset:read",
          "courses:asset:delete",
          "courses:files:browse",
        ]),
      } satisfies CurrentActor;
      const resolve = (
        access: AssetsAuthorization,
        permissions: ReadonlySet<string> = verified.permissions,
      ) =>
        access.resolve.pipe(
          Effect.provideService(CurrentActor, { ...verified, permissions }),
        );
      const project = defineProjectAccess({
        project: "courses",
        permissions: ["course:read"],
        roles: { member: ["course:read"] },
      }).merge(AssetsAccess);
      const memberGrants = project.permissionsForRoles(["member"]);
      expect(memberGrants.has("courses:course:read")).toBe(true);
      expect(yield* resolve(AssetsAccess, memberGrants)).toEqual({
        actorId: "key",
        organizationId: "org",
        permissions: ["list", "read"],
      });
      expect(
        (yield* resolve(
          AssetsAccess.fromMatrix({ list: "courses:files:browse" }),
        )).permissions,
      ).toEqual(["list"]);
      for (const role of ["owner", "admin"]) {
        expect(
          (yield* resolve(
            AssetsAccess,
            AssetsAccess.permissionsForRoles([role]),
          )).permissions,
        ).toEqual(["list", "create", "read", "update", "delete"]);
      }
      expect((yield* resolve(AssetsAccess)).permissions).toEqual([]);
      expect(
        (yield* resolve(
          AssetsAccess.fromMatrix({ delete: "courses:asset:delete" }),
        )).permissions,
      ).toEqual(["delete"]);
    }),
);

it.effect(
  "mounts asset routes without the host API and scopes them to verified context",
  () =>
    Effect.gen(function* () {
      const id = "6f0dac0c-af27-4830-ba7a-24110ef16a0a";
      const signedUrl = "https://storage.example.test/file?signed=1";
      const date = new Date("2026-12-05");
      const sessions = new Map<
        string,
        {
          actorId: string;
          organizationId: string | null;
          permissions: AssetPermission[];
        }
      >([
        [
          "member",
          {
            actorId: "member",
            organizationId: "org-a",
            permissions: ["list", "read", "update"],
          },
        ],
        [
          "other-org",
          {
            actorId: "other-org",
            organizationId: "org-b",
            permissions: ["read", "update"],
          },
        ],
        [
          "reader",
          { actorId: "reader", organizationId: "org-a", permissions: ["read"] },
        ],
        [
          "lister",
          { actorId: "lister", organizationId: "org-a", permissions: ["list"] },
        ],
        [
          "creator",
          {
            actorId: "creator",
            organizationId: "org-a",
            permissions: ["create"],
          },
        ],
        [
          "member-create-only",
          {
            actorId: "member",
            organizationId: "org-a",
            permissions: ["create"],
          },
        ],
        [
          "no-grants",
          { actorId: "no-grants", organizationId: "org-a", permissions: [] },
        ],
        [
          "no-org",
          { actorId: "member", organizationId: null, permissions: ["list"] },
        ],
      ]);
      let queries = 0;
      let downloads = 0;
      let completions = 0;
      const uploadToken = "26f45e94-f050-4ff5-9aee-899389846f7b";
      const newId = "ab669bf9-5374-453c-969d-7020667946d8";
      const intent = {
        name: "replacement.png",
        mimeType: "image/png",
        byteSize: 42,
        checksum: "0".repeat(64),
        assetId: id,
      };
      const { assetId: _, ...newIntent } = intent;
      let published = false;
      const web = HttpRouter.toWebHandler(
        Assets.apiLayer().pipe(
          HttpRouter.provideRequest(WorkflowEngine.layerMemory),
          HttpRouter.provideRequest(
            Layer.mock(Assets, {
              query: (query) => {
                queries++;
                expect(query).toEqual({
                  organizationId: "org-a",
                  search: "logo",
                });
                return Effect.succeed({
                  stats: { assetCount: 10, storageUsedBytes: 420 },
                  items: [
                    {
                      id,
                      name: "Logo.png",
                      mimeType: "image/png",
                      byteSize: 42,
                      createdAt: date,
                      updatedAt: date,
                      objectKey: "private-key",
                      organizationId: "org-a",
                      createdBy: "member",
                      checksum: "checksum",
                      metadata: {},
                    },
                  ],
                });
              },
              download: ({ organizationId, assetId }) => {
                downloads++;
                return organizationId === "org-a" && assetId === id
                  ? Effect.succeed({ url: signedUrl })
                  : Effect.fail(new AssetNotFound({ assetId }));
              },
              rename: ({ assetId, organizationId, name }) => {
                expect(name).toBe("New logo.png");
                return organizationId === "org-a" && assetId === id
                  ? Effect.void
                  : Effect.fail(new AssetNotFound({ assetId }));
              },
              downloadAttachment: ({ organizationId, assetId }) =>
                organizationId === "org-a" && assetId === id
                  ? Effect.succeed({
                      name: "Résumé (2026).png",
                      body: new Blob(["asset content"]).stream(),
                    })
                  : Effect.fail(new AssetNotFound({ assetId })),
              getUploadIntent: ({
                organizationId,
                createdBy,
                uploadToken: token,
              }) =>
                organizationId === "org-a" &&
                createdBy === "member" &&
                token === uploadToken
                  ? Effect.succeed(intent)
                  : organizationId === "org-a" &&
                      createdBy === "creator" &&
                      token === newId
                    ? Effect.succeed(newIntent)
                    : Effect.fail(
                        new AssetUploadInvalid({ message: "Upload not found" }),
                      ),
              queueUploadScan: (request) => {
                completions++;
                const replacement = request.payload.uploadToken === uploadToken;
                expect(request).toEqual({
                  organizationId: "org-a",
                  createdBy: replacement ? "member" : "creator",
                  payload: replacement
                    ? { ...intent, uploadToken }
                    : { ...newIntent, uploadToken: newId },
                });
                return Effect.succeed({
                  uploadToken: request.payload.uploadToken,
                  status: "pending",
                  assetId: null,
                });
              },
              beginUpload: ({ payload }) =>
                Effect.succeed({
                  uploadToken: payload.assetId ? uploadToken : newId,
                  uploadUrl: signedUrl,
                  contentType: payload.mimeType,
                }),
              getUploadScan: ({ uploadToken }) =>
                Effect.succeed({
                  uploadToken,
                  status:
                    published && uploadToken === newId
                      ? "published"
                      : "pending",
                  assetId: published && uploadToken === newId ? newId : null,
                }),
              getOverview: ({ assetId, organizationId }) =>
                organizationId === "org-a" &&
                (assetId === id || (assetId === newId && published))
                  ? Effect.succeed({
                      id: assetId,
                      name: "Logo.png",
                      mimeType: "image/png",
                      processingId: null,
                      status: "unsupported",
                      totalBytes: 0,
                      totalChunks: 0,
                      failure: null,
                      outline: [],
                      nextOutlineOffset: null,
                    })
                  : Effect.fail(new AssetNotFound({ assetId })),
            }),
          ),
          Layer.provide(HttpServer.layerServices),
        ),
        { disableLogger: true },
      );
      yield* Effect.addFinalizer(() => Effect.promise(web.dispose));
      const request = (
        path: string,
        session: string,
        body?: object | "POST",
        method = "POST",
      ) =>
        Effect.promise(() => {
          const verified = sessions.get(session);
          return web.handler(
            new Request(`http://localhost${path}`, {
              ...(body === "POST"
                ? { method: "POST" }
                : body
                  ? { method, body: JSON.stringify(body) }
                  : {}),
              headers: {
                ...(body ? { "content-type": "application/json" } : {}),
                cookie: `session=${session}`,
                "x-organization-id": "org-a",
                "x-asset-permissions": "list,read",
              },
            }),
            verified
              ? Context.make(CurrentActor, {
                  actor: {
                    type: "user",
                    userId: verified.actorId,
                    organizationId: verified.organizationId,
                    roles: [],
                  },
                  organizationId: verified.organizationId,
                  permissions: new Set(
                    verified.permissions.map((operation) =>
                      AssetsAccess.qualify(`asset:${operation}`),
                    ),
                  ),
                })
              : undefined,
          );
        });
      const file = `/api/assets/${id}/file`;
      const rename = (session: string, name: string) =>
        request(`/api/assets/${id}`, session, { name }, "PATCH");
      expect((yield* rename("member", "  New logo.png  ")).status).toBe(204);
      expect((yield* rename("member", "   ")).status).toBe(400);
      expect((yield* rename("lister", "New logo.png")).status).toBe(403);
      expect((yield* rename("other-org", "New logo.png")).status).toBe(404);
      const list = yield* request("/api/assets?search=logo", "member");
      expect(list.status).toBe(200);
      expect(list.headers.get("cache-control")).toBe("private, no-store");
      expect(yield* Effect.promise(() => list.json())).toEqual({
        stats: { assetCount: 10, storageUsedBytes: 420 },
        items: [
          {
            id,
            name: "Logo.png",
            mimeType: "image/png",
            byteSize: 42,
            createdAt: date.toISOString(),
            updatedAt: date.toISOString(),
            url: file,
          },
        ],
      });
      expect(
        (yield* request(`/api/assets?search=${"x".repeat(201)}`, "member"))
          .status,
      ).toBe(400);
      expect((yield* request("/api/assets", "reader")).status).toBe(403);
      expect((yield* request("/api/assets", "no-grants")).status).toBe(403);
      expect((yield* request("/api/assets", "no-org")).status).toBe(403);
      expect((yield* request(file, "invalid")).status).toBe(401);
      expect((yield* request(`/api/assets/${id}`, "invalid")).status).toBe(401);
      expect((yield* request(file, "lister")).status).toBe(403);
      expect((yield* request(file, "no-grants")).status).toBe(403);
      expect(queries).toBe(1);
      expect(downloads).toBe(0);
      const metadataOnly = yield* request("/api/assets?search=logo", "lister");
      expect(metadataOnly.status).toBe(200);
      expect(yield* Effect.promise(() => metadataOnly.json())).toEqual({
        stats: { assetCount: 10, storageUsedBytes: 420 },
        items: [
          {
            id,
            name: "Logo.png",
            mimeType: "image/png",
            byteSize: 42,
            createdAt: date.toISOString(),
            updatedAt: date.toISOString(),
          },
        ],
      });
      expect((yield* request(file, "other-org")).status).toBe(404);
      const response = yield* request(file, "reader");
      expect((yield* request(`${file}?v=1000`, "reader")).status).toBe(302);
      expect((yield* request(`${file}?v=1000`, "lister")).status).toBe(403);
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toBe(signedUrl);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      const attachment = `${file}?download=1`;
      expect((yield* request(attachment, "lister")).status).toBe(403);
      expect((yield* request(attachment, "other-org")).status).toBe(404);
      const downloaded = yield* request(attachment, "reader");
      expect(downloaded.status).toBe(200);
      expect(downloaded.headers.get("content-disposition")).toBe(
        "attachment; filename*=UTF-8''R%C3%A9sum%C3%A9%20%282026%29.png",
      );
      expect(yield* Effect.promise(() => downloaded.text())).toBe(
        "asset content",
      );
      const path = `/api/assets/${id}`;
      const complete = `${path}/complete?attemptId=${uploadToken}`;
      const scan = `${path}?attemptId=${uploadToken}`;
      expect(
        (yield* request(complete, "member-create-only", "POST")).status,
      ).toBe(403);
      expect((yield* request(scan, "member-create-only")).status).toBe(403);
      expect((yield* request(complete, "no-grants", "POST")).status).toBe(403);
      expect((yield* request(complete, "creator", "POST")).status).toBe(404);
      expect(
        (yield* request(
          `/api/assets/${newId}/complete?attemptId=${uploadToken}`,
          "member",
          "POST",
        )).status,
      ).toBe(404);
      expect(completions).toBe(0);
      expect((yield* request(complete, "member", "POST")).status).toBe(200);
      const scanResponse = yield* request(scan, "member");
      expect(yield* Effect.promise(() => scanResponse.json())).toEqual({
        assetId: id,
        attemptId: uploadToken,
        uploadStatus: "pending",
      });
      const details = yield* request(path, "member");
      expect(yield* Effect.promise(() => details.json())).toMatchObject({
        id,
        url: file,
      });
      const start = yield* request("/api/assets", "creator", newIntent);
      expect(yield* Effect.promise(() => start.json())).toEqual({
        assetId: newId,
        uploadUrl: signedUrl,
        contentType: "image/png",
      });
      const newPath = `/api/assets/${newId}`;
      expect((yield* request(newPath, "reader")).status).toBe(404);
      expect((yield* request(`${newPath}/file`, "reader")).status).toBe(404);
      const pending = yield* request(newPath, "creator");
      expect(yield* Effect.promise(() => pending.json())).toEqual({
        assetId: newId,
        uploadStatus: "pending",
      });
      published = true;
      const completion = yield* request(
        `${newPath}/complete`,
        "creator",
        "POST",
      );
      expect(completion.status).toBe(200);
      expect(completion.headers.get("content-type")).toContain(
        "text/event-stream",
      );
      expect(completion.headers.get("x-accel-buffering")).toBe("no");
      const frames = yield* Effect.promise(() => completion.text());
      expect(frames).toContain('"uploadStatus":"pending"');
      expect(frames).toContain('"uploadStatus":"published"');
      const done = yield* request(newPath, "creator");
      expect(yield* Effect.promise(() => done.json())).toEqual({
        assetId: newId,
        uploadStatus: "published",
      });
      const publishedDetails = yield* request(newPath, "reader");
      expect(
        yield* Effect.promise(() => publishedDetails.json()),
      ).toMatchObject({ id: newId, url: `${newPath}/file` });
      expect(completions).toBe(2);
    }).pipe(Effect.scoped),
);
