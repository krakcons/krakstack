import { ClamAV } from "@/services/clamav";
import { Effect } from "effect";

const scanAttachment = (bytes: Uint8Array) =>
  ClamAV.use((clamav) => clamav.scan({ bytes }));

export const runScan = (bytes: Uint8Array) =>
  Effect.runPromise(scanAttachment(bytes).pipe(Effect.provide(ClamAV.layer)));
