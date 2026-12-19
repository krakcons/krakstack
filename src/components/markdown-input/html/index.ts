import { Effect, Queue, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html, Markdown } from "effect/ui/html";
import { ToggleGroup } from "effect/ui/kit";
import {
  Bold,
  Braces,
  ChevronDown,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Pilcrow,
  Redo2,
  SquareCode,
  Strikethrough,
  TextQuote,
  Undo2,
} from "lucide";
import { Button } from "@/components/effectcn/button";
import { Input } from "@/components/effectcn/input";
import {
  ToggleGroupItem,
  ToggleGroupRoot,
} from "@/components/effectcn/toggle-group";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { createLucideIcon } from "@/lib/lucide-effect";
import {
  MarkdownInputMessage as Message,
  headingFormats,
  formatEnabled,
  markdownCodeLanguages,
  markdownHeadingLabels,
  markdownInputBehaviours,
  markdownInputMessages,
  markdownInputOptions,
  markdownInlineTools,
  markdownInsertionMenu,
  markdownToolbarGroups,
  selectionToolbarEnabled,
  markdownMenuItems,
} from "../index";
import { markdownInputClasses as classes } from "../classes";
import { parseEditorMarkdown } from "../markdown";
import {
  MarkdownSurfaceArgs,
  type MarkdownFormat,
  type MarkdownToolbar,
} from "../schema";
import {
  markdownInputViews,
  runMarkdownSurface,
  showMarkdownPopover,
} from "../surface";

export { MarkdownInputEvents } from "../index";
export {
  MarkdownInputFeatures,
  MarkdownInputPropsSchema,
  MarkdownInputVariable,
  type MarkdownInputProps,
} from "../schema";
export { resolveMarkdownVariables } from "../variables";

const Attach = Mount.makeStream(
  "MarkdownInput.surface",
  { args: MarkdownSurfaceArgs.fields },
  (node: HTMLDivElement, initial, changes) =>
    Stream.callback<typeof Message.Type>((queue) =>
      runMarkdownSurface(node, initial, changes, (message) => {
        Queue.offerUnsafe(queue, message);
      }),
    ),
);
const FocusLink = Mount.make(
  "MarkdownInput.focusLink",
  { args: { focus: Schema.Boolean } },
  (input: HTMLInputElement, { focus }) =>
    Effect.sync(() => {
      if (!focus) return;
      const form = input.closest<HTMLElement>("[data-markdown-link-form]");
      showMarkdownPopover(form);
      input.focus({ preventScroll: true });
    }).pipe(Effect.as(Component.noop)),
);
const ShowPopover = Mount.make(
  "MarkdownInput.showPopover",
  {},
  (element: HTMLDivElement) =>
    Effect.sync(() => showMarkdownPopover(element)).pipe(
      Effect.as(Component.noop),
    ),
);

const icons = {
  bold: Bold,
  italic: Italic,
  code: Code,
  link: Link2,
  strike: Strikethrough,
  paragraph: Pilcrow,
  heading1: Heading1,
  heading2: Heading2,
  heading3: Heading3,
  bulletList: List,
  numberedList: ListOrdered,
  taskList: ListTodo,
  quote: TextQuote,
  codeBlock: SquareCode,
  divider: Minus,
  undo: Undo2,
  redo: Redo2,
};

export const MarkdownInput = Html.component({
  ...markdownInputOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...markdownInputBehaviours,
  view: (h, model) => {
    const {
      value,
      disabled,
      label,
      locale,
      className,
      messages,
      variables,
      codeLanguages,
      features,
    } = h.props;
    const copy = markdownInputMessages(
      locale ?? h.reads.localeConfig?.locale ?? "en",
      messages,
    );
    const editable = model.supported === true && !disabled;
    const hasVariables = features?.variables !== false && !!variables?.length;
    const showSelection = selectionToolbarEnabled(features, hasVariables);
    const groups = markdownToolbarGroups(features, hasVariables);
    const linkEnabled = formatEnabled(features, "link");
    const slashItems = markdownMenuItems(copy, variables, features);
    const showSlash = features?.slashMenu !== false && !!slashItems.length;
    const ready = model.supported !== null;
    const notice = h.id("unsupported");
    const menuId = h.id("blocks");
    const {
      tools,
      active,
      link,
      marks,
      heading,
      history,
      slashHint,
      codeBlocks,
    } = model;
    const menu = editable
      ? markdownInsertionMenu(tools, features, hasVariables)
      : undefined;
    const selectionPosition =
      tools?.kind === "selection" ? tools : menu?.selectionPosition;
    const fallback = ready ? undefined : parseEditorMarkdown(value);
    const unsupported =
      model.supported === false || fallback?.supported === false;
    const keepFocus = () =>
      h.button.on("mousedown", () => undefined, { preventDefault: "always" });
    const icon = (format: MarkdownFormat) =>
      createLucideIcon(icons[format])(h, { size: 16 });
    const button = (format: MarkdownFormat) =>
      Button(h, {
        element: keepFocus(),
        size: "icon-sm",
        variant: "ghost",
        class: classes.pressedFormat,
        props: {
          type: "button",
          disabled:
            !editable ||
            ((format === "undo" || format === "redo") && !history[format]),
        },
        onPress: Message.Format({ format }),
      })
        .attrs({
          title: copy[format],
          "aria-label": copy[format],
          "aria-pressed": headingFormats.some((item) => item === format)
            ? editable && heading === format
              ? "true"
              : "false"
            : undefined,
        })
        .children(icon(format));
    const inlineTools = (trigger: MarkdownToolbar) => {
      const inline = markdownInlineTools(
        marks,
        hasVariables,
        menu?.trigger === trigger,
        trigger,
        features,
      );
      if (!inline.items.length) return undefined;
      return ToggleGroup(h, {
        key: trigger,
        props: {
          value: inline.value,
          multiple: true,
          disabled: !editable,
          items: inline.items.map((value) => ({ value })),
        },
        onEmit: ({ value }) => inline.toggled(value),
        view: (parts) =>
          ToggleGroupRoot(h, parts, { size: "sm" }).children(
            ...inline.items.map((item) => {
              const label =
                item === "variable" ? copy.insertVariable : copy[item];
              return ToggleGroupItem(h, parts, { value: item })
                .attrs({
                  title: label,
                  "aria-label": label,
                  "aria-haspopup": item === "variable" ? "listbox" : undefined,
                  "data-markdown-menu-trigger":
                    item === "variable" ? trigger : undefined,
                })
                .on("mousedown", () => undefined, { preventDefault: "always" })
                .children(
                  item === "variable"
                    ? createLucideIcon(Braces)(h, { size: 16 })
                    : icon(item),
                );
            }),
          ),
      });
    };
    return h.div
      .class(`${classes.root} ${classes.codeHeaderHtml} ${className ?? ""}`)
      .attr("data-slot", "markdown-input")
      .children(
        !!groups.length &&
          h.div
            .attrs({ role: "group", "aria-label": copy.formatting })
            .class(classes.toolbar)
            .children(
              ...groups.flatMap(({ key, formats }, index) => [
                index > 0 &&
                  h.div
                    .key(`${key}-separator`)
                    .attr("aria-hidden", "true")
                    .class(classes.separator),
                h.div
                  .key(key)
                  .class(classes.group)
                  .children(
                    ...(key === "inline"
                      ? [inlineTools("toolbar"), linkEnabled && button("link")]
                      : formats.map(button)),
                  ),
              ]),
            ),
        h.div.children(
          editable &&
            linkEnabled &&
            link &&
            h.div
              .attrs({
                "data-markdown-link-form": "",
                "data-above": link.position.above ? "" : undefined,
                popover: "manual",
              })
              .class(classes.linkForm)
              .style({
                top: `${link.position.y}px`,
                left: `${link.position.x}px`,
              })
              .onMount(ShowPopover())
              .on(
                "keydown",
                ({ key }) =>
                  key === "Escape" ? Message.LinkClosed() : undefined,
                { preventDefault: true },
              )
              .children(
                Input(h, {
                  class: "w-auto flex-1",
                  props: { value: link.value },
                  onUpdate: ({ value }) => Message.LinkEdited({ value }),
                })
                  .key(String(link.id))
                  .attrs({
                    "aria-label": copy.url,
                    type: "text",
                    "aria-invalid": link.invalid ? "true" : "false",
                  })
                  .on(
                    "keydown",
                    ({ key }) =>
                      key === "Enter" ? Message.LinkApplied({}) : undefined,
                    { preventDefault: true },
                  )
                  .onMount(FocusLink({ focus: link.focus })),
                Button(h, {
                  size: "sm",
                  props: { type: "button" },
                  onPress: Message.LinkApplied({}),
                }).children(copy.apply),
                link.existing &&
                  Button(h, {
                    size: "sm",
                    variant: "ghost",
                    props: { type: "button" },
                    onPress: Message.LinkRemoved(),
                  }).children(copy.remove),
                Button(h, {
                  size: "sm",
                  variant: "ghost",
                  props: { type: "button" },
                  onPress: Message.LinkClosed(),
                }).children(copy.cancel),
                link.invalid &&
                  h.p
                    .attr("role", "alert")
                    .class("basis-full text-sm text-destructive")
                    .children(copy.invalidLink),
              ),
        ),
        unsupported &&
          h.p.id(notice).class(classes.notice).children(copy.unsupported),
        fallback &&
          h.div
            .class(classes.surface)
            .attr(
              "data-placeholder",
              !disabled && showSlash && fallback.supported && !value.trim()
                ? copy.placeholder
                : undefined,
            )
            .children(
              Markdown.viewBlocks(h, fallback.document, {
                views: markdownInputViews(copy.task),
              }),
            ),
        h.div
          .key("surface")
          .class(classes.surface)
          .attrs({
            hidden: ready ? undefined : "",
            "data-code-language":
              features?.codeLanguage === false ? undefined : "",
            role: "textbox",
            "aria-label": label,
            "aria-multiline": "true",
            "aria-readonly": editable ? "false" : "true",
            "aria-placeholder":
              editable && showSlash ? copy.placeholder : undefined,
            "data-placeholder":
              editable && showSlash && !value.trim()
                ? copy.placeholder
                : undefined,
            "aria-controls": menu ? menuId : undefined,
            "aria-activedescendant": menu?.items[active]
              ? `${menuId}-${active}`
              : undefined,
            "aria-describedby": unsupported ? notice : undefined,
            tabindex: "0",
            contenteditable: editable ? "true" : "false",
          })
          .onMount(
            Attach({
              value,
              disabled,
              request: model.request,
              taskLabel: copy.task,
              headingLabels: markdownHeadingLabels(copy),
              slashItems,
              features,
            }),
          ),
        editable &&
          features?.codeLanguage !== false &&
          codeBlocks.map(({ id, language, left, right, top }) =>
            h.div
              .key(`code-${id}`)
              .class(classes.codeHeader)
              .style({
                top: `${top}px`,
                left: `${left}px`,
                right: `${right}px`,
              })
              .children(
                h.span.class("relative inline-flex max-w-full").children(
                  h.select
                    .attrs({
                      "aria-label": copy.codeLanguage,
                      "data-markdown-code-language": "",
                    })
                    .class(classes.codeLanguage)
                    .on("change", ({ value }) =>
                      Message.CodeLanguageSelected({ id, language: value }),
                    )
                    .children(
                      ...markdownCodeLanguages(
                        copy.plainText,
                        codeLanguages,
                        language,
                      ).map(({ value, label }) =>
                        h.option
                          .key(value)
                          .attrs({
                            value,
                            selected: value === language ? "" : undefined,
                          })
                          .children(label),
                      ),
                    ),
                  h.span
                    .attr("aria-hidden", "true")
                    .class(classes.codeLanguageChevron)
                    .children(createLucideIcon(ChevronDown)(h, { size: 12 })),
                ),
              ),
          ),
        editable &&
          showSlash &&
          !!value.trim() &&
          slashHint &&
          h.span
            .attr("aria-hidden", "true")
            .class(classes.slashHint)
            .style({ top: `${slashHint.y}px`, left: `${slashHint.x}px` })
            .children(copy.placeholder),
        editable &&
          showSelection &&
          !(linkEnabled && link) &&
          selectionPosition &&
          h.div
            .attrs({
              role: "group",
              "aria-label": copy.selection,
              "data-markdown-selection-tools": "",
              popover: "manual",
            })
            .class(classes.floating)
            .onMount(ShowPopover())
            .style({
              top: `${selectionPosition.y}px`,
              left: `${selectionPosition.x}px`,
            })
            .children(inlineTools("selection"), linkEnabled && button("link")),
        menu &&
          h.div
            .attrs({
              id: menuId,
              role: "listbox",
              "aria-label": menu.trigger ? copy.insertVariable : copy.slash,
              popover: "manual",
            })
            .class(classes.menu)
            .onMount(ShowPopover())
            .style({
              top: `${menu.y}px`,
              left: `${menu.x}px`,
              maxHeight:
                menu.maxHeight === undefined
                  ? undefined
                  : `${menu.maxHeight}px`,
            })
            .children(
              !!menu.toolbarQuery &&
                h.p
                  .attr("aria-hidden", "true")
                  .class(classes.menuQuery)
                  .children(menu.toolbarQuery),
              menu.items.length === 0 &&
                h.p
                  .class("px-2 py-1.5 text-sm text-muted-foreground")
                  .children(copy.empty),
              ...menu.items.map((item, index) =>
                Button(h, {
                  element: keepFocus(),
                  class: classes.option,
                  size: "sm",
                  variant: "ghost",
                  props: { type: "button" },
                  onPress: Message.MenuPicked({ index }),
                })
                  .attrs({
                    id: `${menuId}-${index}`,
                    role: "option",
                    "aria-label": item.label,
                    tabindex: "-1",
                    "aria-selected": index === active ? "true" : "false",
                    "data-active": index === active ? "" : undefined,
                  })
                  .children(
                    item._tag === "Block"
                      ? icon(item.format)
                      : createLucideIcon(Braces)(h, { size: 16 }),
                    h.span.class("truncate").children(item.label),
                    item._tag === "Variable" &&
                      h.code
                        .class(classes.variableToken)
                        .children(`{{${item.key}}}`),
                  ),
              ),
            ),
      );
  },
});
