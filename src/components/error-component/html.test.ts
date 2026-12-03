// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, within } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { BrowserHost } from "effect/ui/html";
import { ErrorComponent } from "./html";

describe("HTML ErrorComponent", () => {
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
