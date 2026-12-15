import { expect, it } from "@effect/vitest";
import { assetCopyUrl, assetNameReference, assetUrl } from "./index";
import { assets } from "./index.preview";

const asset = assets[0]!;

it("uses only valid image URLs for the thumbnail", () => {
  const row = { ...asset, url: "/files/logo.png" };
  expect(assetNameReference(row).imageSrc).toBeUndefined();
  const image = { ...row, mimeType: "image/png" };
  expect(assetNameReference(image).imageSrc).toBe(row.url);
  expect(
    assetNameReference({ ...image, url: undefined }).imageSrc,
  ).toBeUndefined();
  expect(
    assetNameReference({ ...image, url: "//example.com/logo.png" }).imageSrc,
  ).toBeUndefined();
});

it.each([
  "javascript:alert(1)",
  "//example.com/file",
  "/\\example.com/file",
  "data:text/plain,hi",
  "https://user:pass@example.com/file",
])("rejects an invalid asset URL: %s", (url) => {
  expect(assetUrl({ ...asset, url })).toBeUndefined();
});

it("resolves a root-relative file URL for copying", () => {
  const url = "/assets/file";
  expect(assetUrl({ ...asset, url })).toBe(url);
  expect(assetCopyUrl(url, "https://example.com")).toBe(
    "https://example.com/assets/file",
  );
  expect(
    assetCopyUrl("https://cdn.example.com/file", "https://example.com"),
  ).toBe("https://cdn.example.com/file");
});
