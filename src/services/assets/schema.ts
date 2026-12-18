import { Schema } from "effect";

export const AssetPermissionSchema = Schema.Literals([
  "list",
  "create",
  "read",
  "update",
  "delete",
]).annotate({ identifier: "AssetPermission" });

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

export const AssetNameSchema = Schema.Trim.check(
  Schema.isMinLength(1),
  Schema.isMaxLength(255),
  Schema.isPattern(/^[^/\\\p{Cc}]+$/u),
).annotate({ identifier: "AssetName" });

const mimeByExtension = new Map([
  ["csv", "text/csv"],
  [
    "docx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  ["json", "application/json"],
  ["md", "text/markdown"],
  [
    "pptx",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  ["rtf", "application/rtf"],
  ["txt", "text/plain"],
  ["vtt", "text/vtt"],
  ["xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  ["zip", "application/zip"],
]);

export const assetUploadMimeTypes: ReadonlySet<string> = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "application/pdf",
  "text/rtf",
  ...mimeByExtension.values(),
]);

export const assetFileMimeType = (file: Pick<File, "name" | "type">) => {
  const dot = file.name.lastIndexOf(".");
  const extension = dot > 0 ? file.name.slice(dot + 1).toLowerCase() : "";
  return (
    mimeByExtension.get(extension) ?? (file.type || "application/octet-stream")
  );
};

export const assetUploadAcceptTypes = (
  matches: (mimeType: string) => boolean,
) =>
  [
    ...Array.from(assetUploadMimeTypes).filter(matches),
    ...Array.from(mimeByExtension, ([extension, mimeType]) =>
      matches(mimeType) ? `.${extension}` : "",
    ).filter(Boolean),
  ].join(",");

export const matchesAssetUploadAccept = (
  accept: string | undefined,
  { name, mimeType }: { readonly name: string; readonly mimeType: string },
) => {
  const types =
    accept
      ?.toLowerCase()
      .split(",")
      .map((type) => type.trim())
      .filter(Boolean) ?? [];
  if (!types.length) return true;
  const filename = name.toLowerCase();
  const mime = mimeType.toLowerCase();
  return types.some((type) =>
    type.startsWith(".")
      ? filename.endsWith(type)
      : type.endsWith("/*")
        ? mime.startsWith(type.slice(0, -1))
        : mime === type,
  );
};

export const isAssetUploadAllowed = (
  file: Parameters<typeof matchesAssetUploadAccept>[1],
  accept?: string,
) =>
  assetUploadMimeTypes.has(file.mimeType) &&
  matchesAssetUploadAccept(accept, file);

export const AssetHttpUrl = Schema.String.check(
  Schema.makeFilter((value) => {
    if (!/^https?:\/\/[^/]/i.test(value) || /[\s\\]/u.test(value)) return false;
    try {
      const url = new URL(value);
      return !url.username && !url.password;
    } catch {
      return false;
    }
  }),
).annotate({ identifier: "AssetHttpUrl" });

export const AssetRelativeUrl = Schema.String.check(
  Schema.isPattern(/^\/(?!\/)[^\s\\]*$/u),
).annotate({ identifier: "AssetRelativeUrl" });
