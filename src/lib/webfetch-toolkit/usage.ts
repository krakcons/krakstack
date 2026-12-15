import { WebFetchToolkitLayer } from "@/lib/webfetch-toolkit";
import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";

export const webFetchLayer = WebFetchToolkitLayer({
  maxResponseBytes: 5 * 1024 * 1024,
  maxContentCharacters: 50_000,
}).pipe(Layer.provide(FetchHttpClient.layer));
