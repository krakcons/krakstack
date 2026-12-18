import { Effect } from "effect";
import {
  FetchHttpClient,
  HttpClient,
  HttpClientRequest,
  HttpClientResponse,
} from "effect/http";
import {
  EmailRenderInput,
  EmailRenderResult,
} from "@/lib/email-document/schema";

export const previewEmailDocument = (data: EmailRenderInput) =>
  HttpClientRequest.post("/api/registry/email-preview").pipe(
    HttpClientRequest.schemaBodyJson(EmailRenderInput)(data),
    Effect.flatMap(HttpClient.execute),
    Effect.flatMap(HttpClientResponse.filterStatusOk),
    Effect.flatMap(HttpClientResponse.schemaBodyJson(EmailRenderResult)),
    Effect.provide(FetchHttpClient.layer),
  );
