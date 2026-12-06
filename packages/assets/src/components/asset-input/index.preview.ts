import { Effect } from "effect";
import { m } from "@/paraglide/messages";
import type { AssetUploadOptions } from "./index";
import type { AssetInputSharedProps } from "./schema";

export const initialAssets = [
  { id: "1", name: "Guide.pdf", mimeType: "application/pdf" },
  { id: "2", name: "FAQ.txt", mimeType: "text/plain" },
  { id: "3", name: "Logo.png", mimeType: "image/png", url: "/logo192.png" },
];

export const bulkUploadMessages = (locale: string) => ({
  [locale]: {
    dialogTitle: m.asset_input_preview_upload_files(),
    dialogDescription: m.asset_input_preview_upload_description(),
  },
});

export const uploadDialogExample = (locale: string) =>
  ({
    label: m.asset_input_preview_upload_files(),
    locale,
    multiple: true,
    uploadTrigger: "button",
    uploader: {
      messages: {
        [locale]: {
          libraryDialogDescription: m.asset_input_preview_upload_description(),
        },
      },
    },
  }) satisfies AssetInputSharedProps;

export const mockUploader: Pick<
  AssetUploadOptions<string>,
  "upload" | "publish"
> = {
  upload: async (_file, { signal, onProgress }) => {
    for (const percent of [25, 60, 100]) {
      await Effect.runPromise(Effect.sleep("250 millis"), { signal });
      onProgress(percent);
    }
    return crypto.randomUUID();
  },
  publish: async (assetId, signal) => {
    await Effect.runPromise(Effect.sleep("600 millis"), { signal });
    return { status: "published", assetId };
  },
};
