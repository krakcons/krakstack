import { assetTableMessages } from "./index";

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

export const previewAction = (
  locale: string,
  action: "replace" | "delete",
  assetId: string,
) => {
  const asset = assets.find(({ id }) => id === assetId);
  return asset ? `${assetTableMessages(locale)[action]}: ${asset.name}` : "";
};
