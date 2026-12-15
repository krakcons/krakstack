import { expect, it } from "@effect/vitest";
import { isAssetUploadAllowed } from "./schema";

it("restricts project uploads by extension, MIME type, or MIME family", () => {
  const accept = ".zip, application/pdf, image/*";
  expect(
    isAssetUploadAllowed(
      { name: "EXPORT.ZIP", mimeType: "application/zip" },
      accept,
    ),
  ).toBe(true);
  expect(
    isAssetUploadAllowed(
      { name: "report", mimeType: "application/pdf" },
      accept,
    ),
  ).toBe(true);
  expect(
    isAssetUploadAllowed({ name: "photo.png", mimeType: "image/png" }, accept),
  ).toBe(true);
  expect(
    isAssetUploadAllowed({ name: "notes.txt", mimeType: "text/plain" }, accept),
  ).toBe(false);
});

it("keeps the built-in allowlist even with a project restriction", () => {
  expect(
    isAssetUploadAllowed(
      { name: "data.exe", mimeType: "application/octet-stream" },
      ".exe",
    ),
  ).toBe(false);
  const zip = { name: "export.zip", mimeType: "application/zip" };
  expect(isAssetUploadAllowed(zip)).toBe(true);
  expect(isAssetUploadAllowed(zip, "application/pdf")).toBe(false);
});
