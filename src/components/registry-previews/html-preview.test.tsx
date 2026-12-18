// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { Effect, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html, HtmlServer } from "effect/ui/html";
import { PlatformPreview } from "@/services/docs/components/react/platform-preview";
import {
  EffectHtmlIsland,
  makeEffectHtmlIslandMount,
} from "@/components/island/react";

afterEach(cleanup);

describe("HtmlPreview", () => {
  it("hydrates interactive Effect UI HTML inside React", async () => {
    const Message = UiSchema.TaggedEnum({ Increment: {} });
    const Counter = Html.component({
      name: "IslandCounter",
      model: Schema.Number,
      message: Message,
    }).make({
      init: () => 0,
      update: { Increment: ({ model }) => model + 1 },
      view: (h, count) =>
        h.button.on("click", Message.Increment()).children(`Count: ${count}`),
    });
    const { html, state } = await Effect.runPromise(
      HtmlServer.renderToHtml(Counter, {}),
    );
    render(
      <EffectHtmlIsland
        mount={makeEffectHtmlIslandMount(Counter, {})}
        rendered={{ html, state }}
        messages={{ en: { failed: "Preview failed" } }}
      />,
    );

    const button = screen.getByRole("button", { name: "Count: 0" });
    await waitFor(() =>
      expect(button.parentElement?.getAttribute("aria-busy")).toBe("false"),
    );
    fireEvent.click(button);
    expect(await screen.findByRole("button", { name: "Count: 1" })).toBe(
      button,
    );
  });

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
