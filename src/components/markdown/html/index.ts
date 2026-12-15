import { Schema } from "effect";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Tabs } from "effect/ui/kit";
import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import { CodeBlock } from "@/components/code-block/html";
import {
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsRoot,
  TabsTab,
} from "@/components/effectcn/tabs";
import { markdownClass, markdownTabListClass } from "../classes";
import {
  markdownDefaultTab,
  markdownSegments,
  markdownTabsBehaviours,
  markdownTabsOptions,
} from "../index";
import { MarkdownContentPropsSchema, MarkdownTab } from "../schema";

export type { MarkdownContentProps } from "../schema";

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
  "data-markdown-task",
  "id",
  "start",
  "title",
]);

/** Only translates the elements and attributes produced by compileMarkdown. */
const renderNode = <Msg>(
  h: Pick<View.WithTags<Msg, never, Html.Elements>, "el" | "input">,
  node: DefaultTreeAdapterTypes.ChildNode,
): string | null | View.Content<Msg> => {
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

const MarkdownTabs = Html.component(markdownTabsOptions).make({
  ...markdownTabsBehaviours,
  view: (h, value) => {
    const { tabs, locale, messages } = h.props;
    const panel = ({ html, codeBlocks }: typeof MarkdownTab.Type) =>
      markdownSegments({ html, codeBlocks }).flatMap(
        ({ html, index, block }) => [
          h.div
            .key(`html-${index}`)
            .attr("data-markdown-prose", "")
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
                  props: { ...block, locale, messages },
                }),
              ),
        ],
      );
    if (tabs.length === 1) return h.div.children(...panel(tabs[0]));
    return Tabs(h, {
      props: {
        value: tabs[Number(value)] ? value : markdownDefaultTab,
        tabs: tabs.map((_, index) => ({ value: String(index) })),
      },
      onEmit: { Selected: ({ value }) => value },
      view: (parts) =>
        TabsRoot(h, parts).children(
          TabsList(h, parts, {
            variant: "underline",
            class: `${markdownTabListClass} data-[orientation=horizontal]:border-b-0`,
          }).children(
            ...tabs.map(({ label, platformLabel }, index) =>
              TabsTab(h, parts, { value: String(index) }).children(
                platformLabel ? `${label} · ${platformLabel}` : label,
              ),
            ),
            TabsIndicator(h, parts, {
              class:
                "group-data-[variant=underline]/tabs-list:data-[orientation=horizontal]:bottom-0 group-data-[variant=underline]/tabs-list:data-[orientation=horizontal]:bg-foreground motion-reduce:transition-none",
            }),
          ),
          ...tabs.map((tab, index) =>
            TabsPanel(h, parts, { value: String(index) })?.children(
              ...panel(tab),
            ),
          ),
        ),
    });
  },
});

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
            .attr("data-markdown-prose", "")
            .children(
              parseFragment(html).childNodes.map((node) => renderNode(h, node)),
            ),
          block &&
            h.div
              .key(`code-${index}`)
              .class("my-5")
              .children(
                block.tabs
                  ? MarkdownTabs(h, {
                      key: String(index),
                      props: {
                        tabs: block.tabs,
                        locale: h.props.locale,
                        messages: h.props.messages,
                      },
                    })
                  : CodeBlock(h, {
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
