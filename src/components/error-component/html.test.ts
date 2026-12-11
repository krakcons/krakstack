// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, within } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { TestClock } from "effect/testing";
import { BrowserHost } from "effect/ui/html";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { vi } from "vitest";
import { ErrorComponent } from "./html";

describe("HTML ErrorComponent", () => {
  it.effect("resets copied feedback after the latest successful copy", () =>
    Effect.gen(function* () {
      const writeText = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { clipboard: { writeText } });
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => vi.unstubAllGlobals()),
      );
      const play = yield* HtmlPlay.make(ErrorComponent, {
        pathname: "/checkout",
        locale: "en",
      });
      const copy = HtmlLocator.role("button", { name: "Copy error details" });
      const status = play.expect(HtmlLocator.role("status"));

      yield* play.click(copy);
      yield* status.toHaveText("Error details copied");
      yield* TestClock.adjust("1 second");
      yield* play.click(copy);
      yield* TestClock.adjust("500 millis");
      yield* status.toHaveText("Error details copied");
      expect(writeText).toHaveBeenCalledTimes(2);

      yield* TestClock.adjust("1 second");
      yield* status.toHaveText("");

      const details = play.expect(
        HtmlLocator.role("textbox", { name: "Error details" }),
      );
      writeText.mockRejectedValueOnce(new Error("Clipboard unavailable"));
      yield* play.click(copy);
      yield* details.toExist();
      yield* TestClock.adjust("1500 millis");
      yield* status.toHaveText("");
      yield* details.toExist();

      yield* play.click(copy);
      yield* status.toHaveText("Error details copied");
      yield* details.toBeAbsent();
    }).pipe(Effect.provide(TestHost.layer()), Effect.scoped),
  );

  it("reveals a safe selectable report when the clipboard is unavailable", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = Scope.makeUnsafe();
    try {
      await Effect.runPromise(
        BrowserHost.mountEffect(
          ErrorComponent,
          {
            pathname: "/checkout?private=secret#hash",
            error: { message: "Connection failed" },
            locale: "en",
            diagnostics: { reference: "example-trace" },
          },
          host,
          { head: false },
        ).pipe(Scope.provide(scope)),
      );
      const view = within(host);
      fireEvent.click(view.getByRole("button", { name: "Copy error details" }));
      const details = await view.findByRole<HTMLTextAreaElement>("textbox", {
        name: "Error details",
      });
      expect(details.value).toContain("Page: /checkout\n");
      expect(details.value).toContain("Reference: example-trace");
      expect(details.value).not.toContain("secret");
      details.setSelectionRange(0, 0);
      details.focus();
      expect(details.selectionEnd).toBe(details.value.length);
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      host.remove();
    }
  });
});
