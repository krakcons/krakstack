import { Effect, Schema } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Blocks } from "@krak-stack/registry/lucide-effect";
import { DocsArticle, DocsLayout } from "./.";
import { docsPreview } from "../index.preview";

const Message = UiSchema.TaggedEnum({
  Selected: { href: Schema.String },
}).annotate({ identifier: "DocsPreviewMessage" });
const Navigate = Command.make(
  "DocsPreview/Navigate",
  { args: { href: Schema.String } },
  ({ href }) => Effect.sync(() => globalThis.location?.assign(href)),
);

export const Preview = Html.component({
  name: "DocsPreview",
  model: Schema.Null,
  message: Message,
}).make({
  init: () => null,
  update: {
    Selected: ($, { href }) =>
      $.run(Navigate.make({ href }).pipe(Command.asNoop)),
  },
  view: (h) => {
    const { layout, article, heading, description } = docsPreview();
    return h.div
      .class(
        "relative h-96 overflow-auto rounded-lg border [&_aside]:h-96 [&_main]:min-h-96",
      )
      .children(
        DocsLayout(h, {
          props: layout,
          onEmit: { Selected: Message.Selected },
          slots: {
            brandIcon: Blocks(h, { size: 16 }),
            content: DocsArticle(h, {
              props: article,
              slots: {
                body: h.section
                  .class("space-y-2")
                  .children(
                    h.h2
                      .attr("id", heading.id)
                      .class("text-xl font-semibold")
                      .children(heading.title),
                    h.p.children(description),
                  ),
              },
            }),
          },
        }),
      );
  },
});
