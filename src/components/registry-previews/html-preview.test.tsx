// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { Effect, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html, HtmlServer } from "effect/ui/html";
import { PlatformPreview } from "@/services/docs/components/react/platform-preview";

afterEach(cleanup);

describe("HtmlPreview", () => {
  it("keeps the live preview when the docs loader refreshes its SSR seed", async () => {
    const preview = Html.component({
      name: "PreviewSeedTest",
      model: Schema.Struct({}).annotate({ identifier: "PreviewSeedModel" }),
      message: UiSchema.TaggedEnum({ Noop: {} }).annotate({
        identifier: "PreviewSeedMessage",
      }),
    }).make({
      init: () => ({}),
      update: { Noop: ({ model }) => model },
      view: (h) => h.p.children("Server preview"),
    });
    const { state } = await Effect.runPromise(
      HtmlServer.renderToHtml(preview, {}),
    );
    const dispose = vi.fn();
    const mount = vi.fn(async (container: HTMLElement) => {
      container.textContent = "Filtered preview";
      return dispose;
    });
    const labels = { loading: "Loading", failed: "Preview failed" };
    const { rerender } = render(
      <PlatformPreview
        platform="html"
        mount={mount}
        labels={labels}
        rendered={{ html: "<p>Server preview</p>", state }}
      />,
    );
    await screen.findByText("Filtered preview");

    rerender(<PlatformPreview platform="html" mount={mount} labels={labels} />);

    expect(screen.getByText("Filtered preview")).toBeTruthy();
    expect(mount).toHaveBeenCalledTimes(1);
    expect(dispose).not.toHaveBeenCalled();
  });
});
