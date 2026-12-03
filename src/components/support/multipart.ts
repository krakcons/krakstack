import { Effect, FileSystem, Schema } from "effect";
import { Multipart } from "effect/http";
import { HttpApiSchema } from "effect/http-api";
import {
  screenshotFormats,
  SupportErrorDetails,
  SupportMessage,
  SupportReplyEmail,
  supportScreenshotLimit,
  supportScreenshotMaxBytes,
} from "./schema";

export const SupportMultipartPayload = Schema.Struct({
  message: SupportMessage,
  replyEmail: Schema.optionalKey(SupportReplyEmail),
  errorDetails: Schema.optionalKey(SupportErrorDetails),
  attachments: Schema.optionalKey(
    Multipart.FilesSchema.check(Schema.isMaxLength(supportScreenshotLimit)),
  ),
})
  .annotate({ identifier: "SupportMultipartPayload" })
  .pipe(
    HttpApiSchema.asMultipart({
      maxParts: supportScreenshotLimit + 3,
      maxFieldSize: 32 * 1024,
      maxFileSize: supportScreenshotMaxBytes,
      maxTotalSize:
        supportScreenshotLimit * supportScreenshotMaxBytes + 1024 * 1024,
    }),
  );

export class InvalidSupportScreenshot extends Schema.TaggedError<
  InvalidSupportScreenshot,
  { readonly brand: unique symbol }
>()("InvalidSupportScreenshot", {}) {}

/** Read bounded temporary files from SupportMultipartPayload and check their signatures. */
export const readSupportScreenshots = Effect.fn("Support.readScreenshots")(
  function* (files: readonly Multipart.PersistedFile[]) {
    const fs = yield* FileSystem.FileSystem;
    return yield* Effect.forEach(files, (file, index) =>
      Effect.gen(function* () {
        const format = screenshotFormats.get(file.contentType);
        if (!format) return yield* new InvalidSupportScreenshot();
        const content = yield* fs.readFile(file.path);
        if (
          !format.signatures.every(([offset, signature]) =>
            signature.every((byte, index) => content[offset + index] === byte),
          )
        ) {
          return yield* new InvalidSupportScreenshot();
        }
        return {
          content,
          contentType: file.contentType,
          filename: `screenshot-${index + 1}.${format.extension}`,
        };
      }),
    );
  },
);
