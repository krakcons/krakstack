import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { MarkdownContent } from "@/components/markdown/html";
import { compileMarkdown } from "@/components/markdown/server";
import { markdownInputExample, markdownInputLayouts } from "../index.preview";
import { MarkdownInput } from ".";

const Layout = Schema.Literals(["standard", "compact"]).annotate({
  identifier: "MarkdownInputPreviewLayout",
});

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
  Reset: {},
  LayoutSelected: { layout: Layout },
});

export const Preview = Html.component({
  name: "MarkdownInputPreview",
  model: Schema.Struct({ value: Schema.String, layout: Layout }).annotate({
    identifier: "MarkdownInputPreviewModel",
  }),
  message: Message,
}).make({
  init: () => ({ value: markdownInputExample().value, layout: "standard" }),
  update: {
    Changed: ($, { value }) => $.evolve({ value }),
    Reset: ($) => $.evolve({ value: markdownInputExample().value }),
    LayoutSelected: ($, { layout }) => $.evolve({ layout }),
  },
  view: (h, { value, layout }) => {
    const {
      label,
      locale,
      reset,
      source,
      preview,
      variables,
      layouts,
      layout: layoutLabel,
    } = markdownInputExample();
    const { document, codeBlocks, headingIds } = compileMarkdown(value, {
      headingIdPrefix: `${h.id("markdown-preview")}-`,
      allowTabs: false,
    });
    return h.div.class("space-y-4").children(
      h.div
        .attrs({ role: "group", "aria-label": layoutLabel })
        .class("flex gap-1")
        .children(
          ...layouts.map(({ value, label }) =>
            Button(h, {
              size: "sm",
              variant: value === layout ? "secondary" : "ghost",
              props: { type: "button" },
              onPress: Message.LayoutSelected({ layout: value }),
            })
              .key(value)
              .attr("aria-pressed", value === layout ? "true" : "false")
              .children(label),
          ),
        ),
      MarkdownInput(h, {
        props: {
          value,
          label,
          locale,
          variables,
          features: markdownInputLayouts[layout],
        },
        onEmit: { Changed: Message.Changed },
      }),
      h.section
        .attr("aria-label", preview)
        .class("space-y-2")
        .children(
          h.div
            .attr("aria-hidden", "true")
            .class("text-sm font-medium")
            .children(preview),
          MarkdownContent(h, {
            props: {
              document,
              codeBlocks,
              headingIds,
              locale,
              className: "rounded-lg border p-4 text-base!",
            },
          }),
        ),
      h.figure
        .class("space-y-2")
        .children(
          h.figcaption.class("text-sm font-medium").children(source),
          h.pre
            .class(
              "overflow-auto rounded-lg border p-3 text-sm whitespace-pre-wrap",
            )
            .children(value),
        ),
      Button(h, {
        size: "sm",
        variant: "outline",
        props: { type: "button" },
        onPress: Message.Reset(),
      }).children(reset),
    );
  },
});
