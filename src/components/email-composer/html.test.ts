// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { within, waitFor } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { BrowserHost } from "effect/ui/html";
import { EmailComposer } from "./html.experimental";

describe("Effect UI Email Composer", () => {
  it("exports variable samples to the sandboxed HTML and text previews", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = Scope.makeUnsafe();
    try {
      const props = {
        label: "Message",
        value: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                { type: "text", text: "Hello " },
                { type: "mention", attrs: { id: "name" } },
              ],
            },
          ],
        },
        variables: [
          { key: "name", label: "Name", sample: "Alex", type: "text" as const },
        ],
      };
      const root = await Effect.runPromise(
        BrowserHost.mountEffect(EmailComposer, props, host).pipe(
          Scope.provide(scope),
        ),
      );
      const view = within(host);
      const frame = await view.findByTitle("Email preview");
      await waitFor(() =>
        expect(frame.getAttribute("srcdoc")).toContain("Alex"),
      );
      expect(frame.getAttribute("sandbox")).toBe("");
      expect(
        (view.getByLabelText("Plain-text email") as HTMLTextAreaElement).value,
      ).toContain("Hello Alex");
      root.setProps({
        ...props,
        variables: [{ ...props.variables[0]!, sample: "Sam" }],
      });
      await waitFor(() =>
        expect(frame.getAttribute("srcdoc")).toContain("Sam"),
      );
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      host.remove();
    }
  });
});
