import { Option, Schema } from "effect";
import { UiSchema, type View } from "effect/ui";
import { Html, Markdown } from "effect/ui/html";
import { Tabs } from "effect/ui/kit";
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
  markdownHeadingIds,
  markdownInlineText,
  markdownListIsLoose,
  markdownTabsBehaviours,
  markdownTabsOptions,
  markdownUrl,
  walkMarkdownBlocks,
} from "../index";
import {
  decodeMarkdownDocument,
  MarkdownHtmlPropsSchema,
  MarkdownInstallationMethod,
  MarkdownTab,
} from "../schema";

export type MarkdownContentProps = typeof MarkdownHtmlPropsSchema.Type;

const taskCheckbox = <Msg>(h: Html.H<Msg>, checked: boolean) => [
  h.input.attr("type", "checkbox").disabled(true).checked(checked),
  " ",
];

const renderDocument = <Msg, R>(
  h: Html.H<Msg>,
  encoded: string,
  renderCode: (code: Markdown.CodeBlock, index: number) => View.Content<Msg, R>,
  renderTabs?: () => View.Content<Msg, R> | undefined,
  headingIds?: ReadonlyArray<string>,
) => {
  const document = decodeMarkdownDocument(encoded);
  const headingId = markdownHeadingIds();
  let headingIndex = 0;
  const tightParagraphs = new WeakSet<object>();
  const taskParagraphs = new WeakMap<object, boolean>();
  walkMarkdownBlocks(document.blocks, (block) => {
    if (block._tag !== "List") return;
    const loose = markdownListIsLoose(block);
    for (const { blocks, checked } of block.items) {
      if (!loose) {
        for (const child of blocks) {
          if (child._tag === "Paragraph") tightParagraphs.add(child);
        }
      }
      const first = blocks[0];
      if (first?._tag === "Paragraph" && Option.isSome(checked))
        taskParagraphs.set(first, checked.value);
    }
  });
  return Markdown.viewBlocks<Msg, R>(h, document, {
    islands: { Tabs: () => renderTabs?.() },
    views: {
      Heading: (h, { level, content }, children) => {
        const generatedId = headingId(markdownInlineText(content));
        const id = headingIds?.[headingIndex++] ?? generatedId;
        return h
          .el(`h${level}`)
          .attr("id", id)
          .children(
            children,
            (level === 2 || level === 3) &&
              h.a
                .attrs({ href: `#${id}`, "aria-hidden": "true" })
                .children("#"),
          );
      },
      InlineCode: (h, { value }) =>
        h.code.attr("data-inline-code", "").children(value),
      Link: (h, { url, title }, children) => {
        const href = markdownUrl(url);
        const external = /^https?:\/\//.test(href);
        return h.a
          .attrs({
            href,
            title: Option.getOrUndefined(title) || undefined,
            target: external ? "_blank" : undefined,
            rel: external ? "noreferrer" : undefined,
          })
          .children(children);
      },
      Image: (h, { url, alt, title }) => {
        const src = markdownUrl(url, true);
        return src
          ? h.img.attrs({
              src,
              alt,
              title: Option.getOrUndefined(title) || undefined,
            })
          : h.text(alt);
      },
      Paragraph: (h, paragraph, children) => {
        const checked = taskParagraphs.get(paragraph);
        const task = checked !== undefined && taskCheckbox(h, checked);
        return tightParagraphs.has(paragraph)
          ? h.span.class("contents").children(task, children)
          : h.p.children(task, children);
      },
      ListItem: (h, { blocks, checked }, children) =>
        h.li
          .attr("data-markdown-task", Option.isSome(checked) ? "" : undefined)
          .children(
            Option.isSome(checked) &&
              blocks[0]?._tag !== "Paragraph" &&
              taskCheckbox(h, checked.value),
            children,
          ),
      Table: (h, table, header, rows) =>
        h.div
          .attr("data-markdown-table", "")
          .children(Markdown.defaultViews.Table(h, table, header, rows)),
      TableCell: (h, _cell, content, alignment, isHeader) =>
        h
          .el(isHeader ? "th" : "td")
          .attr(
            "align",
            alignment === "None" ? undefined : alignment.toLowerCase(),
          )
          .children(content),
      CodeBlock: (_h, code, index) => renderCode(code, index),
    },
  });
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
    const panel = ({ document }: typeof MarkdownTab.Type, tabIndex: number) =>
      document &&
      h.div.attr("data-markdown-prose", "").children(
        renderDocument(h, document, (code, index) =>
          h.div.class("my-5").children(
            CodeBlock(h, {
              key: `${tabIndex}:${index}`,
              props: {
                code: code.value,
                language: Option.getOrElse(code.language, () => "text"),
                locale,
                messages,
              },
            }),
          ),
        ),
      );
    if (tabs.length === 1 && !live) return h.div.children(panel(tabs[0], 0));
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
                panel(tab, index),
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
  props: MarkdownHtmlPropsSchema.mapFields((fields) => ({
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
    const { codeBlocks, document, headingIds, locale, messages, tabs } =
      h.props;
    const previewIndex = codeBlocks.findIndex(({ tabs }) =>
      tabs?.some((tab) => tab.preview),
    );
    let blockIndex = 0;
    const renderTabs = (index: number) => {
      const panels = codeBlocks[index]?.tabs;
      if (!panels) return;
      const live = index === previewIndex;
      return h.div.class("my-5").children(
        MarkdownTabs(h, {
          key: String(index),
          props: {
            tabs: scopedTabs(panels, tabs?.platform),
            locale,
            messages,
            controls: live ? tabs : { ...tabs, previewLabel: undefined },
          },
          slots: { preview: live ? h.slots.preview : undefined },
          onEmit: {
            PlatformSelected: TabSelection.PlatformSelected,
            InstallationSelected: TabSelection.InstallationSelected,
          },
        }),
      );
    };
    return h.div
      .class(h.props.classes?.root ?? markdownClass, h.props.className)
      .children(
        h.div.attr("data-markdown-prose", "").children(
          renderDocument(
            h,
            document,
            (code) => {
              const index = blockIndex++;
              // Older compiled documents represented tabs as code fences.
              return (
                renderTabs(index) ??
                h.div.class("my-5").children(
                  CodeBlock(h, {
                    key: String(index),
                    props: {
                      code: code.value,
                      language: Option.getOrElse(code.language, () => "text"),
                      locale,
                      messages,
                    },
                  }),
                )
              );
            },
            () => renderTabs(blockIndex++),
            headingIds,
          ),
        ),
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
