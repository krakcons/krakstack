// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Effect, Schema } from "effect";
import { Html } from "effect/ui/html";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { afterEach } from "vitest";
import { ExportButton as HtmlExportButton } from "./html";
import { ExportButton } from "./react";

afterEach(cleanup);

it("opens React Export from the supplied button and disables it while pending", async () => {
  const trigger = <button type="button">Download results</button>;
  const { rerender } = render(<ExportButton data={[]} trigger={trigger} />);
  const button = screen.getByRole<HTMLButtonElement>("button", {
    name: "Download results",
  });
  fireEvent.keyDown(button, { key: "ArrowDown" });
  expect(await screen.findByRole("menu")).toBeDefined();
  rerender(<ExportButton data={[]} trigger={trigger} pending />);
  expect(button.disabled).toBe(true);
});

const HtmlExportPreview = Html.component({
  name: "CustomExportTriggerTest",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    HtmlExportButton(h, {
      props: { data: [], label: "Download results", customTrigger: true },
      slots: { trigger: h.span("Custom trigger contents") },
    }),
});

it.effect("forwards the HTML trigger slot through ExportButton", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(HtmlExportPreview, {});
    const button = HtmlLocator.role("button", { name: "Download results" });
    yield* play.expect(button).toHaveText(/Custom trigger contents/);
    yield* play.click(button);
    yield* play.expect(button).toHaveAttribute("aria-expanded", "true");
  }).pipe(Effect.provide(TestHost.layer())),
);
