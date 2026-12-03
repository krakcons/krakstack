// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { Effect, Schema } from "effect";
import { Html, HtmlServer } from "effect/ui/html";
import { HtmlPreview } from "./html-preview";

afterEach(cleanup);

describe("HtmlPreview", () => {
  it("keeps the live preview when the docs loader refreshes its SSR seed", async () => {
    const preview = Html.component({
      name: "PreviewSeedTest",
      model: Schema.Null,
    }).make({
      init: () => null,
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
    const { rerender } = render(
      <HtmlPreview
        mount={mount}
        rendered={{ html: "<p>Server preview</p>", state }}
      />,
    );
    await screen.findByText("Filtered preview");

    rerender(<HtmlPreview mount={mount} rendered={undefined} />);

    expect(screen.getByText("Filtered preview")).toBeTruthy();
    expect(mount).toHaveBeenCalledTimes(1);
    expect(dispose).not.toHaveBeenCalled();
  });
});
