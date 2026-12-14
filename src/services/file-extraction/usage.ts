import { FileExtractionService } from "@krak-stack/registry/service-file-extraction";
import { Effect } from "effect";

export const extractMarkdown = (bytes: Uint8Array) =>
  FileExtractionService.use((files) =>
    files.markdown({
      bytes,
      filename: "document.pdf",
      mimeType: "application/pdf",
    }),
  ).pipe(Effect.provide(FileExtractionService.layer));
