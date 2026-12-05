import { getLocale } from "@/paraglide/runtime";
import { AssetTable } from "./react";

const timestamp = new Date("2026-12-05T12:00:00Z");
const assets = [
  { id: "1", name: "Guide.pdf", mimeType: "application/pdf", byteSize: 327680 },
  { id: "2", name: "Logo.png", mimeType: "image/png", byteSize: 8400 },
  { id: "3", name: "FAQ.txt", mimeType: "text/plain", byteSize: 780 },
].map((asset) => ({ ...asset, createdAt: timestamp, updatedAt: timestamp }));

export const Preview = () => (
  <AssetTable assets={assets} locale={getLocale()} timeZone="UTC" />
);
