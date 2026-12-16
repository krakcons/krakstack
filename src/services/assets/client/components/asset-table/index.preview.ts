import { Effect, Layer } from "effect";
import { Query } from "effect/ui";
import { assetFileMimeType } from "../../../schema";
import {
  AssetLibraryActions,
  AssetList,
  type AssetLibraryAccess,
  type AssetListItemSchema,
} from "../../library";

const timestamp = new Date("2026-12-05T12:00:00Z");
export const assets = [
  { id: "1", name: "Guide.pdf", mimeType: "application/pdf", byteSize: 327680 },
  {
    id: "2",
    name: "Logo.png",
    mimeType: "image/png",
    byteSize: 8400,
    url: "/logo192.png",
  },
  {
    id: "3",
    name: "FAQ.txt",
    mimeType: "text/plain",
    byteSize: 780,
    url: "/asset-table-demo.txt",
  },
].map((asset) => ({ ...asset, createdAt: timestamp, updatedAt: timestamp }));

type Row = typeof AssetListItemSchema.Type;
const demoId = (id: number | string) =>
  `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`;

const previewLibraryLayer = (initial: readonly Row[]) =>
  Layer.unwrap(
    Effect.sync(() => {
      let nextId = assets.length + 1;
      const rows = new Map<string, Row>(
        initial.map((asset) => {
          const id = demoId(asset.id);
          return [id, { ...asset, id }];
        }),
      );
      const staged = new WeakMap<object, Row>();
      return Layer.mergeAll(
        Query.layer(),
        AssetList.toLayer(() =>
          Effect.sync(() => ({
            items: [...rows.values()],
            stats: {
              assetCount: rows.size,
              storageUsedBytes: [...rows.values()].reduce(
                (total, row) => total + row.byteSize,
                0,
              ),
            },
          })),
        ),
        Layer.succeed(AssetLibraryActions, {
          upload: (file, progress, replaceId) =>
            Effect.sync(() => {
              const id = replaceId ?? demoId(nextId++);
              const attempt = { assetId: id };
              const now = new Date();
              staged.set(attempt, {
                id,
                name: file.name,
                mimeType: assetFileMimeType(file),
                byteSize: file.size,
                createdAt: rows.get(id)?.createdAt ?? now,
                updatedAt: now,
              });
              progress(100);
              return attempt;
            }),
          publish: (attempt) =>
            Effect.gen(function* () {
              const row = staged.get(attempt);
              if (!row)
                return { status: "rejected", reason: "failed" } as const;
              rows.set(row.id, row);
              staged.delete(attempt);
              yield* AssetList.invalidate();
              return { status: "published", assetId: row.id } as const;
            }),
          rename: (id, name) =>
            Effect.sync(() => {
              const row = rows.get(id);
              if (row) rows.set(id, { ...row, name, updatedAt: new Date() });
            }).pipe(Effect.andThen(AssetList.invalidate())),
          remove: (ids) =>
            Effect.sync(() => ({
              deletedIds: ids.filter((id) => rows.delete(id)),
              failures: [],
            })).pipe(Effect.tap(() => AssetList.invalidate())),
        }),
      );
    }),
  );

export const previewExamples = [
  { key: "populated", initial: assets },
  { key: "empty", initial: [] },
].map(({ key, initial }) => ({
  key,
  access: {
    scopeKey: `asset-table-preview-${key}`,
    permissions: ["list", "read", "create", "update", "delete"],
  } satisfies AssetLibraryAccess,
  layer: previewLibraryLayer(initial),
}));
