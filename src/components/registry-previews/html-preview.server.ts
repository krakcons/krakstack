import { Effect } from "effect";
import type { Component } from "effect/ui";
import { HtmlServer, type Html } from "effect/ui/html";

export const renderHtmlPreview = async (
  preview: Component.Members<
    string,
    {},
    null,
    never,
    never,
    never,
    Html.Elements
  >,
) => {
  const { html, state, failures } = await Effect.runPromise(
    HtmlServer.renderToHtml(preview, {}),
  );
  return failures.length === 0 ? { html, state } : undefined;
};
