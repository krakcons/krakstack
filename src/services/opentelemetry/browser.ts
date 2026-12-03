import { Effect, FiberSet, Layer, Predicate, Schema, Stream } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import {
  type Otlp,
  OtlpExporter,
  OtlpLogger,
  OtlpMetrics,
  OtlpSerialization,
  OtlpTracer,
} from "effect/observability";

import { OtlpEvents, event, type EventExportOptions } from "./events";
import { defaultTelemetryPaths } from "./paths";

export type { EventAttributes, EventOptions } from "./schema";

class BrowserReportedError extends Schema.TaggedError<
  BrowserReportedError,
  { readonly brand: unique symbol }
>()("BrowserReportedError", {
  type: Schema.Literals(["window.error", "unhandledrejection"]),
  message: Schema.String,
  stack: Schema.optional(Schema.String),
}) {}

const reportBrowserException = (exception: BrowserReportedError) => {
  const sanitized = sanitizeBrowserException(exception);
  return Effect.fail(
    new BrowserReportedError({ type: exception.type, ...sanitized }),
  ).pipe(
    Effect.withSpan("browser.exception", {
      root: true,
      sampled: true,
      attributes: {
        "exception.type": exception.type,
        "exception.message": sanitized.message,
        "exception.stacktrace": sanitized.stack ?? "",
      },
    }),
    Effect.ignoreCause,
  );
};

/** Essential diagnostics omit arbitrary messages, functions, URL queries and directories. */
export const sanitizeBrowserException = (input: {
  readonly type: string;
  readonly stack?: string;
}) => ({
  message:
    input.type === "window.error"
      ? "Browser error"
      : "Unhandled promise rejection",
  stack: input.stack
    ?.split("\n")
    .slice(1, 21)
    .flatMap((line) => {
      const match = line.match(/([a-zA-Z0-9_.-]+\.(?:m?js|tsx?)):(\d+):(\d+)/);
      return match ? [`${match[1]}:${match[2]}:${match[3]}`] : [];
    })
    .join("\n"),
});

const BrowserExceptionTrackingLive = Layer.effectDiscard(
  Stream.merge(
    Stream.fromEventListener<ErrorEvent>(globalThis, "error", {
      bufferSize: 100,
    }).pipe(
      Stream.map((event) => {
        const error: unknown = event.error;
        return new BrowserReportedError({
          type: "window.error",
          message: event.message,
          stack: Predicate.isError(error) ? error.stack : undefined,
        });
      }),
    ),
    Stream.fromEventListener<PromiseRejectionEvent>(
      globalThis,
      "unhandledrejection",
      { bufferSize: 100 },
    ).pipe(
      Stream.map((event) => {
        const reason: unknown = event.reason;
        return new BrowserReportedError(
          Predicate.isError(reason)
            ? {
                type: "unhandledrejection",
                message: reason.message,
                stack: reason.stack,
              }
            : {
                type: "unhandledrejection",
                message: "Unhandled promise rejection",
              },
        );
      }),
    ),
  ).pipe(Stream.runForEach(reportBrowserException), Effect.forkScoped),
);

const browserLifecycleFlushing = (
  beginFlush: () => void,
  endFlush: () => void,
) =>
  Layer.effectDiscard(
    Effect.gen(function* () {
      const flusher = yield* OtlpExporter.Flusher;
      const fibers = yield* FiberSet.make();
      const run = yield* FiberSet.runtime(fibers)();
      const flush = () => {
        run(
          Effect.acquireUseRelease(
            Effect.sync(beginFlush),
            () => flusher.flush,
            () => Effect.sync(endFlush),
          ),
        );
      };
      const onVisibilityChange = () => {
        if (document.visibilityState === "hidden") flush();
      };

      yield* Effect.acquireRelease(
        Effect.sync(() => {
          document.addEventListener("visibilitychange", onVisibilityChange);
          globalThis.addEventListener("pagehide", flush);
        }),
        () =>
          Effect.sync(() => {
            document.removeEventListener(
              "visibilitychange",
              onVisibilityChange,
            );
            globalThis.removeEventListener("pagehide", flush);
          }),
      );
    }),
  );

type OtlpOptions = Parameters<typeof Otlp.layerJson>[0];

type SignalOptions<Options> = Omit<Options, "url" | "resource" | "headers">;

export interface BrowserOtlpOptions {
  readonly serviceName: string;
  readonly serviceVersion?: string;
  readonly attributes?: NonNullable<OtlpOptions["resource"]>["attributes"];
  readonly baseUrl?: string;
  /** Exact endpoints, overriding the URLs derived from baseUrl. Events use logs. */
  readonly urls?: Partial<Record<"logs" | "metrics" | "traces", string>>;
  readonly headers?: OtlpOptions["headers"];
  readonly traces?:
    false | SignalOptions<Parameters<typeof OtlpTracer.layer>[0]>;
  readonly metrics?:
    false | SignalOptions<Parameters<typeof OtlpMetrics.layer>[0]>;
  readonly logs?: false | SignalOptions<Parameters<typeof OtlpLogger.layer>[0]>;
  /** Named OTLP log events; no automatic page tracking or analytics enrichment. */
  readonly events?: false | EventExportOptions;
}

export class BrowserOtlp {
  static readonly event = event;

  static readonly layer = ({
    attributes,
    baseUrl,
    logs = false,
    events = {},
    metrics = false,
    serviceName,
    serviceVersion,
    traces = {},
    urls,
    headers,
  }: BrowserOtlpOptions) =>
    Layer.suspend(() => {
      // Export workers use the context captured when the exporter was built,
      // rather than the context of the caller waiting for a flush.
      let lifecycleFlushes = 0;
      const transport = Layer.effect(
        HttpClient.HttpClient,
        Effect.map(HttpClient.HttpClient, (client) =>
          client.pipe(
            HttpClient.transformResponse((response) =>
              Effect.suspend(() =>
                lifecycleFlushes > 0
                  ? Effect.provideService(
                      response,
                      FetchHttpClient.RequestInit,
                      {
                        keepalive: true,
                      },
                    )
                  : response,
              ),
            ),
          ),
        ),
      ).pipe(Layer.provide(FetchHttpClient.layer));
      const eventOptions = events === false ? undefined : events;
      const resource = { attributes, serviceName, serviceVersion };
      const request =
        baseUrl === undefined ? undefined : HttpClientRequest.get(baseUrl);
      const signalUrl = (signal: "logs" | "metrics" | "traces") =>
        urls?.[signal] ??
        (request
          ? HttpClientRequest.appendUrl(request, `/v1/${signal}`).url
          : defaultTelemetryPaths[signal]);
      const exporters = Layer.mergeAll(
        events !== false
          ? OtlpEvents.layer({
              exportInterval: "30 seconds",
              maxBatchSize: 100,
              shutdownTimeout: "3 seconds",
              ...eventOptions,
              url: signalUrl("logs"),
              resource,
              headers,
            })
          : OtlpEvents.disabledLayer,
        traces !== false
          ? OtlpTracer.layer({
              exportInterval: "30 seconds",
              ...traces,
              url: signalUrl("traces"),
              resource,
              headers,
            })
          : Layer.empty,
        metrics !== false
          ? OtlpMetrics.layer({
              exportInterval: "60 seconds",
              ...metrics,
              url: signalUrl("metrics"),
              resource,
              headers,
            })
          : Layer.empty,
        logs !== false
          ? OtlpLogger.layer({
              excludeLogSpans: true,
              mergeWithExisting: true,
              ...logs,
              url: signalUrl("logs"),
              resource,
              headers,
            })
          : Layer.empty,
      ).pipe(
        Layer.provideMerge(OtlpExporter.layerFlusher),
        Layer.provide(OtlpSerialization.layerJson),
        Layer.provide(transport),
      );

      return Layer.mergeAll(
        browserLifecycleFlushing(
          () => {
            lifecycleFlushes += 1;
          },
          () => {
            lifecycleFlushes -= 1;
          },
        ),
        traces !== false ? BrowserExceptionTrackingLive : Layer.empty,
      ).pipe(Layer.provideMerge(exporters));
    });
}
