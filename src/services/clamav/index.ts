import { Config, Context, Effect, Layer, Schema, Semaphore } from "effect";
import { Socket } from "effect/socket";

export type ClamAVVerdict =
  | { readonly _tag: "Clean" }
  | { readonly _tag: "Detected"; readonly signature: string }
  | { readonly _tag: "Unscannable" };

export class ClamAVError extends Schema.TaggedError<ClamAVError>()(
  "ClamAVError",
  {
    reason: Schema.Literals([
      "Unavailable",
      "Timeout",
      "InvalidReply",
      "ScanFailed",
    ]),
  },
) {}

type Endpoint = { readonly host: string; readonly port: number };
export class ClamAVTransport extends Context.Service<
  ClamAVTransport,
  (endpoint: Endpoint) => Effect.Effect<Socket.Socket, Socket.SocketError>
>()("krak-stack/ClamAVTransport") {}

const maxBytes = 100 * 1024 * 1024;

const request = (
  connect: ClamAVTransport["Service"],
  endpoint: Endpoint,
  bytes?: Uint8Array,
) =>
  Effect.gen(function* () {
    const socket = yield* connect(endpoint);
    const pull = yield* Socket.readerBytes(socket);
    const writer = yield* socket.writer;

    let sent = bytes === undefined;
    const send = Effect.gen(function* () {
      if (bytes === undefined) return yield* writer.write("zPING\0");
      yield* writer.write("zINSTREAM\0");
      for (let offset = 0; offset < bytes.length;) {
        const size = Math.min(64 * 1024, bytes.length - offset);
        const frame = new Uint8Array(4 + size);
        new DataView(frame.buffer).setUint32(0, size);
        frame.set(bytes.subarray(offset, offset + size), 4);
        yield* writer.write(frame);
        offset += size;
      }
      sent = true;
      yield* writer.write(new Uint8Array(4));
    });

    const reply = new Uint8Array(4096);
    let length = 0;
    const read = Effect.gen(function* () {
      while (true) {
        for (const chunk of yield* pull) {
          if (length + chunk.length > reply.length)
            return yield* new ClamAVError({ reason: "InvalidReply" });
          reply.set(chunk, length);
          length += chunk.length;
        }
      }
    }).pipe(
      Effect.catchTag("SocketError", (error) =>
        error.reason._tag === "SocketCloseError"
          ? Effect.void
          : Effect.fail(error),
      ),
    );
    // Send and receive concurrently: clamd may reject an upload before it ends.
    yield* Effect.raceFirst(read, send.pipe(Effect.andThen(Effect.never)));
    const end = reply.subarray(0, length).indexOf(0);
    if (end < 0 || end !== length - 1)
      return yield* new ClamAVError({
        reason: length ? "InvalidReply" : "Unavailable",
      });
    const line = new TextDecoder().decode(reply.subarray(0, end));
    if (!sent && line === "stream: OK")
      return yield* new ClamAVError({ reason: "InvalidReply" });
    return line;
  }).pipe(
    Effect.scoped,
    Effect.catchTag("SocketError", () =>
      Effect.fail(new ClamAVError({ reason: "Unavailable" })),
    ),
    Effect.timeoutOrElse({
      duration: "60 seconds",
      orElse: () => Effect.fail(new ClamAVError({ reason: "Timeout" })),
    }),
  );

export class ClamAV extends Context.Service<
  ClamAV,
  {
    readonly scan: (input: {
      readonly bytes: Uint8Array;
    }) => Effect.Effect<ClamAVVerdict, ClamAVError>;
    readonly ping: () => Effect.Effect<void, ClamAVError>;
  }
>()("krak-stack/ClamAV") {
  static readonly layerWith = (endpoint: Endpoint) =>
    Layer.effect(this, ClamAV.make(endpoint));

  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const host = yield* Config.schema(Schema.NonEmptyString, "CLAMAV_HOST");
      const port = yield* Config.Port("CLAMAV_PORT").pipe(
        Config.withDefault(3310),
      );
      return yield* ClamAV.make({ host, port });
    }),
  );

  static readonly layerTest = (service: ClamAV["Service"]) =>
    Layer.succeed(this, service);

  private static readonly make = (endpoint: Endpoint) =>
    Effect.gen(function* () {
      const connect = yield* ClamAVTransport;
      const semaphore = yield* Semaphore.make(2);
      const scan = Effect.fn("ClamAV.scan")(function* ({
        bytes,
      }: {
        readonly bytes: Uint8Array;
      }) {
        if (bytes.length === 0 || bytes.length > maxBytes)
          return { _tag: "Unscannable" } as const;
        const line = yield* semaphore.withPermit(
          request(connect, endpoint, bytes),
        );
        if (line === "stream: OK") return { _tag: "Clean" } as const;
        if (/^INSTREAM size limit exceeded\.? ERROR$/.test(line))
          return { _tag: "Unscannable" } as const;
        const match = /^stream: ([^\r\n]+) FOUND$/.exec(line);
        if (match) {
          const signature = match[1];
          if (
            /^Heuristics\.(Limits\.Exceeded|Encrypted)(?:\.|$)/.test(signature)
          ) {
            return { _tag: "Unscannable" } as const;
          }
          return { _tag: "Detected", signature } as const;
        }
        return yield* new ClamAVError({
          reason: line.endsWith(" ERROR") ? "ScanFailed" : "InvalidReply",
        });
      });
      const ping = Effect.fn("ClamAV.ping")(function* () {
        if ((yield* request(connect, endpoint)) !== "PONG") {
          return yield* new ClamAVError({ reason: "InvalidReply" });
        }
      });
      return { scan, ping };
    });
}
