import { Schema } from "effect";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import { CodeBlock } from "@/components/code-block/html";
import { markdownClass } from "./classes";
import { markdownSegments } from "./index";
import { MarkdownContentPropsSchema } from "./schema";

export type { MarkdownContentProps } from "./schema";

const tags = new Set([
  "a",
  "blockquote",
  "br",
  "code",
  "del",
  "div",
  "em",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "input",
  "li",
  "ol",
  "p",
  "strong",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
]);
const attributes = new Set([
  "alt",
  "align",
  "aria-hidden",
  "data-inline-code",
  "data-markdown-table",
  "id",
  "start",
  "title",
]);

/** Only translates the elements and attributes produced by compileMarkdown. */
const renderNode = (
  h: Pick<View.WithTags<never, never, Html.Elements>, "el" | "input">,
  node: DefaultTreeAdapterTypes.ChildNode,
): string | null | View.Content<never> => {
  if ("value" in node) return node.value;
  if (!("tagName" in node) || !tags.has(node.tagName)) return null;
  if (node.tagName === "input") {
    return h.input
      .attrs({ type: "checkbox", disabled: "" })
      .checked(node.attrs.some(({ name }) => name === "checked"));
  }
  const values: Record<string, string> = {};
  for (const { name, value } of node.attrs) {
    if (attributes.has(name)) values[name] = value;
    if (
      node.tagName === "a" &&
      name === "href" &&
      /^(?:\/|#|https?:\/\/|mailto:)/.test(value)
    ) {
      values.href = value;
      if (/^https?:\/\//.test(value)) {
        values.target = "_blank";
        values.rel = "noreferrer";
      }
    }
    if (
      node.tagName === "img" &&
      name === "src" &&
      /^(?:\/|#|https?:\/\/)/.test(value)
    )
      values.src = value;
  }
  return h
    .el(node.tagName)
    .attrs(values)
    .children(node.childNodes.map((child) => renderNode(h, child)));
};

/** Render the output of compileMarkdown; arbitrary HTML is not a supported input. */
export const MarkdownContent = Html.component({
  name: "MarkdownContent",
  props: MarkdownContentPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div
      .class(h.props.classes?.root ?? markdownClass, h.props.className)
      .children(
        markdownSegments(h.props).flatMap(({ html, index, block }) => [
          h.div
            .key(`html-${index}`)
            .children(
              parseFragment(html).childNodes.map((node) => renderNode(h, node)),
            ),
          block &&
            h.div
              .key(`code-${index}`)
              .class("my-5")
              .children(
                CodeBlock(h, {
                  key: String(index),
                  props: {
                    ...block,
                    locale: h.props.locale,
                    messages: h.props.messages,
                  },
                }),
              ),
        ]),
      ),
});
