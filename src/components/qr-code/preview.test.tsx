// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, render, waitFor, within } from "@testing-library/react";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { Preview as HtmlPreview } from "./html.preview";
import { qrCodeGeometry } from "./index";
import { Preview as ReactPreview } from "./react.preview";

const checkUrlEditing = async (target: HTMLElement) => {
  const view = within(target);
  const input = view.getByRole<HTMLInputElement>("textbox", {
    name: "Website URL",
  });
  const qrPath = () =>
    view.getByRole("img").querySelector("path")?.getAttribute("d");
  expect(input.value).toBe("https://krakstack.net");
  expect(qrPath()).toBe(qrCodeGeometry(input.value)?.path);

  const url = "https://example.org/path?item=123#details";
  fireEvent.input(input, { target: { value: url } });
  await waitFor(() => expect(qrPath()).toBe(qrCodeGeometry(url)?.path));

  fireEvent.input(input, { target: { value: "" } });
  await waitFor(() => expect(view.queryByRole("img")).toBeNull());
};

it("regenerates the React preview when the URL changes", async () => {
  const { container, unmount } = render(<ReactPreview />);
  try {
    await checkUrlEditing(container);
  } finally {
    unmount();
  }
});

it.effect("regenerates the HTML preview when the URL changes", () =>
  Effect.scoped(
    Effect.gen(function* () {
      const target = document.body.appendChild(document.createElement("div"));
      yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
      const root = yield* BrowserHost.mountEffect(HtmlPreview, {}, target, {
        head: false,
      });
      yield* root.adopted;
      yield* Effect.promise(() => checkUrlEditing(target));
    }),
  ),
);
