// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { OtlpExporter } from "effect/observability";
import { afterEach, vi } from "vitest";
import { BrowserOtlp } from "@krak-stack/registry/opentelemetry/browser";

import { siteBrowserOtlp } from "./browser-telemetry";

afterEach(() => vi.unstubAllGlobals());

describe("site browser telemetry", () => {
  it.effect("exports events and spans without requesting OTLP URLs", () => {
    const requests = new Map<string, string>();
    vi.stubGlobal("fetch", async (url: URL, init: RequestInit) => {
      if (url.pathname.startsWith("/api/otel/")) {
        throw new TypeError("Blocked OTLP URL");
      }
      const request = new Request(url, init);
      expect(url.origin).toBe(location.origin);
      expect(request.method).toBe("POST");
      requests.set(url.pathname, await request.text());
      return new Response("{}");
    });

    return Effect.gen(function* () {
      yield* BrowserOtlp.event("diagnostics.test");
      yield* Effect.void.pipe(Effect.withSpan("diagnostics.test-span"));
      yield* (yield* OtlpExporter.Flusher).flush;

      expect([...requests.keys()].sort()).toEqual([
        "/api/diagnostics/events",
        "/api/diagnostics/spans",
      ]);
      expect(requests.get("/api/diagnostics/events")).toContain(
        "diagnostics.test",
      );
      expect(requests.get("/api/diagnostics/spans")).toContain(
        "diagnostics.test-span",
      );
    }).pipe(Effect.provide(siteBrowserOtlp));
  });
});
