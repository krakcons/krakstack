import { Speech } from "@krak-stack/registry/speech";
import { Effect, type Redacted } from "effect";

export const transcribeRecording = (
  audio: Uint8Array,
  apiKey: Redacted.Redacted<string>,
) =>
  Speech.use((speech) =>
    speech.transcribe({ audio, mimeType: "audio/webm" }),
  ).pipe(
    Effect.provide(
      Speech.layer({
        baseUrl:
          "https://api.cloudflare.com/client/v4/accounts/ACCOUNT_ID/ai/v1",
        apiKey,
        gatewayId: "my-gateway",
      }),
    ),
  );
