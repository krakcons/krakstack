import { BunSocket } from "@effect/platform-bun";
import { ClamAV, ClamAVTransport } from "@/services/clamav";
import { Effect, Layer } from "effect";

const clamavLayer = ClamAV.layer.pipe(
  Layer.provide(Layer.succeed(ClamAVTransport, BunSocket.makeNet)),
);

const scanAttachment = (bytes: Uint8Array) =>
  ClamAV.use((clamav) => clamav.scan({ bytes }));

export const runScan = (bytes: Uint8Array) =>
  Effect.runPromise(scanAttachment(bytes).pipe(Effect.provide(clamavLayer)));
