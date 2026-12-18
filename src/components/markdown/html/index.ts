import { Schema } from "effect";
import { UiSchema, type View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Tabs } from "effect/ui/kit";
import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import { CodeBlock } from "../../code-block/html";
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
import {
  MarkdownContentPropsSchema,
  MarkdownInstallationMethod,
  MarkdownTab,
} from "../schema";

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

const TabSelection = UiSchema.TaggedEnum({
  PlatformSelected: { platform: Schema.String },
  InstallationSelected: { method: MarkdownInstallationMethod },
});

const TabControls = Schema.Struct({
  platform: Schema.optional(Schema.String),
  installation: Schema.optional(MarkdownInstallationMethod),
  previewLabel: Schema.optional(Schema.String),
  platformLabel: Schema.optional(Schema.String),
});

const MarkdownTabs = Html.component({
  ...markdownTabsOptions,
  props: markdownTabsOptions.props.mapFields((fields) => ({
    ...fields,
    controls: Schema.optional(TabControls),
  })),
  events: TabSelection,
  slots: ["preview"],
}).make({
  ...markdownTabsBehaviours,
  update: ($, value) => {
    const { tabs, controls } = $.props;
    const tab = tabs[Number(value)];
    if (tab?.preview && controls?.platform !== undefined) {
      return $.set(value).emit(
        TabSelection.PlatformSelected({ platform: tab.preview }),
      );
    }
    if (tab?.installation && controls?.installation !== undefined) {
      return $.set(value).emit(
        TabSelection.InstallationSelected({ method: tab.installation }),
      );
    }
    return value;
  },
  view: (h, value) => {
    const { tabs, locale, messages, controls } = h.props;
    const live =
      controls?.previewLabel !== undefined && tabs.some((tab) => tab.preview);
    const installation =
      tabs.every((tab) => tab.installation) &&
      new Set(tabs.map((tab) => tab.installation)).size === tabs.length;
    const selected =
      live && controls.platform !== undefined
        ? String(
            Math.max(
              0,
              tabs.findIndex((tab) => tab.preview === controls.platform),
            ),
          )
        : installation && controls?.installation !== undefined
          ? String(
              Math.max(
                0,
                tabs.findIndex(
                  (tab) => tab.installation === controls.installation,
                ),
              ),
            )
          : value;
    const label = (tab: typeof MarkdownTab.Type) =>
      tab.platformLabel && controls?.platform === undefined
        ? `${tab.label} · ${tab.platformLabel}`
        : tab.label;
    const panel = (
      { html, codeBlocks }: typeof MarkdownTab.Type,
      tabIndex: number,
    ) =>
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
                  key: `${tabIndex}:${index}`,
                  props: { ...block, locale, messages },
                }),
              ),
        ],
      );
    if (tabs.length === 1 && !live) return h.div.children(...panel(tabs[0], 0));
    const content = Tabs(h, {
      props: {
        value: tabs[Number(selected)] ? selected : markdownDefaultTab,
        tabs: tabs.map((_, index) => ({ value: String(index) })),
      },
      onEmit: { Selected: ({ value }) => value },
      view: (parts) =>
        TabsRoot(h, parts).children(
          TabsList(h, parts, {
            variant: "underline",
            class: `${markdownTabListClass} data-[orientation=horizontal]:border-b-0`,
          })
            .attr("aria-label", live ? controls.platformLabel : undefined)
            .children(
              ...tabs.map((tab, index) =>
                TabsTab(h, parts, { value: String(index) }).children(
                  label(tab),
                ),
              ),
              TabsIndicator(h, parts, {
                class:
                  "group-data-[variant=underline]/tabs-list:data-[orientation=horizontal]:bottom-0 group-data-[variant=underline]/tabs-list:data-[orientation=horizontal]:bg-foreground motion-reduce:transition-none",
              }),
            ),
          ...tabs.map((tab, index) =>
            TabsPanel(h, parts, { value: String(index) })
              ?.attr("aria-label", label(tab))
              .children(
                live && String(index) === selected && h.slots.preview,
                ...panel(tab, index),
              ),
          ),
        ),
    });
    return live
      ? h.section
          .attrs({
            "aria-label": controls.previewLabel,
            "data-markdown-preview-tabs": "",
          })
          .children(content)
      : content;
  },
});

/** Render the output of compileMarkdown; arbitrary HTML is not a supported input. */
export const MarkdownContent = Html.component({
  name: "MarkdownContent",
  props: MarkdownContentPropsSchema.mapFields((fields) => ({
    ...fields,
    tabs: Schema.optional(TabControls),
  })),
  slots: ["preview"],
  model: Schema.Null,
  message: TabSelection,
  events: TabSelection,
  restore: false,
}).make({
  init: () => null,
  update: ($, selection) => $.emit(selection),
  view: (h) => {
    const segments = markdownSegments(h.props);
    const previewIndex = segments.find(({ block }) =>
      block?.tabs?.some((tab) => tab.preview),
    )?.index;
    return h.div
      .class(h.props.classes?.root ?? markdownClass, h.props.className)
      .children(
        segments.flatMap(({ html, index, block }) => [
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
                        tabs: scopedTabs(block.tabs, h.props.tabs?.platform),
                        locale: h.props.locale,
                        messages: h.props.messages,
                        controls:
                          index === previewIndex
                            ? h.props.tabs
                            : { ...h.props.tabs, previewLabel: undefined },
                      },
                      slots: {
                        preview:
                          index === previewIndex ? h.slots.preview : undefined,
                      },
                      onEmit: {
                        PlatformSelected: TabSelection.PlatformSelected,
                        InstallationSelected: TabSelection.InstallationSelected,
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
      );
  },
});

const scopedTabs = (
  tabs: readonly [
    typeof MarkdownTab.Type,
    ...ReadonlyArray<typeof MarkdownTab.Type>,
  ],
  selected: string | undefined,
) => {
  if (!selected || !tabs.every((tab) => tab.platform !== undefined))
    return tabs;
  const first = tabs.find((tab) => tab.platform === selected) ?? tabs[0];
  return [
    first,
    ...tabs.filter((tab) => tab !== first && tab.platform === first.platform),
  ] as const;
};
