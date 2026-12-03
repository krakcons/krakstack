import { Schema } from "effect";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Popover, Tabs } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { Input, inputVariants } from "@/components/effectcn/input";
import {
  PopoverPopup,
  PopoverPositioner,
  PopoverTitle,
} from "@/components/effectcn/popover";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Copy, Image, X, createLucideIcon } from "@/lib/lucide-effect";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide";
import {
  emailElementTypes,
  richTextFromEmailText,
  validateEmailDocument,
} from "@/lib/email-document/model";
import { EmailColor, EmailImageUrl } from "@/lib/email-document/schema";
import {
  RichTextLink,
  type RichTextDocument,
} from "@/lib/email-document/legacy-rich-text/schema";
import { resolveEmailEditorClasses } from "./classes";
import {
  EmailEditorMessage as Message,
  emailEditorBehaviours,
  emailEditorMessages,
  emailEditorOptions,
  fonts,
} from "./index";
import { LegacyEditor } from "./legacy-editor.html";

export type {
  EmailEditorSharedProps as EmailEditorProps,
  EmailEditorMessages,
} from "./schema";
export { EmailEditorPropsSchema } from "./schema";
export { EmailEditorEvents } from "./index";

const Grip = createLucideIcon(GripVertical);
const Edit = createLucideIcon(Pencil);
const Add = createLucideIcon(Plus);
const Remove = createLucideIcon(Trash2);

/** @deprecated Use EmailComposer for new integrations. */
export const EmailEditor = Html.component({
  ...emailEditorOptions,
  reads: { localeConfig: krakstackLocaleRead },
  slots: ["preview"],
}).make({
  ...emailEditorBehaviours,
  view: (h, model) => {
    const emailEditorClasses = resolveEmailEditorClasses(h.props.classes);
    const {
      value,
      variables = [],
      requiredVariables,
      messages,
      disabled = false,
    } = h.props;
    const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = emailEditorMessages(locale, messages);
    const selected = value.elements.find(({ id }) => id === model.active);
    const invalid =
      validateEmailDocument({ document: value, variables, requiredVariables })
        .length > 0;
    const field = (label: string, child: View.Content<typeof Message.Type>) =>
      h.label.class(emailEditorClasses.inspectorField).children(label, child);
    const input = (
      label: string,
      current: string | number,
      onInput: (value: string) => typeof Message.Type,
      options: { type?: string; min?: number; max?: number } = {},
    ) =>
      field(
        label,
        Input(h, {
          props: { value: String(current), disabled },
          onUpdate: ({ value }) => onInput(value),
        }).attrs({
          type: options.type ?? "text",
          min: options.min?.toString(),
          max: options.max?.toString(),
        }),
      );
    const select = (
      label: string,
      current: string,
      values: readonly { value: string; label: string }[],
      change: (value: string) => typeof Message.Type,
    ) =>
      field(
        label,
        h.select
          .class(inputVariants())
          .disabled(disabled)
          .on("change", ({ value }) => change(value))
          .children(
            ...values.map(({ value, label }) =>
              h.option
                .key(value)
                .attrs({ value, selected: value === current ? "" : undefined })
                .children(label),
            ),
          ),
      );
    const choices = (keys: readonly (keyof typeof copy)[]) =>
      keys.map((value) => ({ value, label: copy[value] }));
    const button = (
      message: typeof Message.Type,
      blocked = disabled,
      variant: "ghost" | "outline" = "outline",
    ) =>
      Button(h, {
        size: "sm",
        variant,
        props: { type: "button", disabled: blocked },
        onPress: message,
      });
    const editText = (
      key: string,
      label: string,
      doc: RichTextDocument,
      onChange: (content: RichTextDocument) => typeof Message.Type,
      singleLine = false,
    ) =>
      LegacyEditor(h, {
        key,
        props: { value: doc, label, disabled, variables, singleLine, locale },
        onEmit: { Changed: ({ value }) => onChange(value) },
      });
    const setting =
      (key: (typeof Message.Type & { _tag: "Setting" })["key"]) =>
      (value: string) =>
        Message.Setting({ id: selected!.id, key, value });
    const color = (value: string, fallback: string) =>
      Schema.is(EmailColor)(value) ? value : fallback;
    const dragType = `application/x-krak-email-${h
      .id("canvas")
      .replaceAll(/[^a-zA-Z0-9]/g, "")
      .toLowerCase()}`;
    const max = value.elements.length >= 40;
    const designPopover = (
      popover: "add" | "branding",
      children: () => View.Content<typeof Message.Type>,
    ) =>
      Popover(h, {
        key: popover,
        props: {
          open: model.designPopover === popover,
          align: popover === "add" ? "start" : "end",
          sideOffset: 4,
        },
        onEmit: {
          RequestedOpen: () =>
            Message.SetDesignPopover({ popover, open: true }),
          RequestedClose: () =>
            Message.SetDesignPopover({ popover, open: false }),
          Settled: () => undefined,
        },
        view: (parts) =>
          h.div.children(
            parts
              .trigger({
                element: h.button.class(
                  buttonVariants({ variant: "outline", size: "sm" }),
                ),
              })
              .children(
                popover === "add" && Add(h, { size: 16 }),
                copy[popover],
              ),
            parts
              .portal(h.div)
              ?.children(
                PopoverPositioner(h, parts).children(
                  PopoverPopup(h, parts).children(
                    PopoverTitle(h, parts).children(copy[popover]),
                    children(),
                  ),
                ),
              ),
          ),
      });
    const design = () =>
      h.div.class("space-y-4").children(
        ...(["subject", "preview"] as const).map((key) => {
          const label = key === "subject" ? copy.subject : copy.preheader;
          return h.div
            .key(key)
            .class("space-y-1.5")
            .children(
              h.p.class(emailEditorClasses.sectionHeading).children(label),
              editText(
                `header-${key}`,
                label,
                richTextFromEmailText(value[key]),
                (content) => Message.Header({ key, content }),
                true,
              ),
            );
        }),
        h.div
          .class(
            "flex flex-wrap items-start justify-between gap-2 rounded-xl border bg-muted/20 p-2",
          )
          .children(
            designPopover("add", () =>
              h.div.class("grid gap-1").children(
                ...emailElementTypes.map((kind) =>
                  Button(h, {
                    element: h.button.on("click", () =>
                      Message.Add({
                        id: crypto.randomUUID(),
                        kind,
                        text: copy.newText,
                        button: copy.newButton,
                        image: copy.newImage,
                      }),
                    ),
                    props: { disabled: disabled || max, type: "button" },
                    size: "sm",
                    variant: "ghost",
                  }).children(copy[kind]),
                ),
              ),
            ),
            designPopover("branding", () =>
              h.div.class(emailEditorClasses.actionGrid).children(
                ...(
                  [
                    "background",
                    "surface",
                    "primary",
                    "primaryText",
                    "text",
                  ] as const
                ).map((key) =>
                  input(
                    key === "text" ? copy.foreground : copy[key],
                    value.appearance[key],
                    (value) => Message.Appearance({ key, value }),
                    { type: "color" },
                  ),
                ),
                select(
                  copy.font,
                  value.appearance.font,
                  choices(["sans", "serif", "mono"]),
                  (value) => Message.Appearance({ key: "font", value }),
                ),
              ),
            ),
          ),
        h.div
          .class("min-w-0 rounded-xl border p-3")
          .attr("data-slot", "email-editor-canvas")
          .style({
            backgroundColor: color(value.appearance.background, "#f4f4f5"),
          })
          .children(
            h.div
              .class("min-w-0 rounded-lg p-2 shadow-sm")
              .style({
                backgroundColor: color(value.appearance.surface, "#ffffff"),
                color: color(value.appearance.text, "#18181b"),
                fontFamily: fonts[value.appearance.font],
              })
              .children(
                !value.elements.length &&
                  h.p
                    .class(emailEditorClasses.previewPlaceholder)
                    .children(copy.empty),
                h.ol
                  .class("grid gap-1")
                  .attr("aria-label", copy.content)
                  .children(
                    ...value.elements.map((element, index) => {
                      let item = h.li
                        .key(element.id)
                        .class("flex items-start gap-1 rounded-lg");
                      let grip = h.button
                        .attr("type", "button")
                        .attr("disabled", disabled ? "" : undefined)
                        .class("cursor-grab p-1")
                        .attr(
                          "aria-label",
                          `${copy[element.type]}: ${copy.local}`,
                        );
                      if (!disabled) {
                        item = item
                          .dropTarget({
                            accepts: [dragType],
                            dropEffect: "move",
                          })
                          .on("drop", ({ data }) => {
                            const source = data[dragType];
                            return source
                              ? Message.Move({
                                  source,
                                  target: element.id,
                                })
                              : undefined;
                          });
                        grip = grip
                          .draggable(
                            { [dragType]: element.id },
                            { effectAllowed: "move" },
                          )
                          .on("dragstart", () => undefined)
                          .on(
                            "keydown",
                            ({ key }) => {
                              const target =
                                key === "Home"
                                  ? value.elements[0]
                                  : key === "End"
                                    ? value.elements.at(-1)
                                    : value.elements[
                                        index +
                                          (key === "ArrowUp"
                                            ? -1
                                            : key === "ArrowDown"
                                              ? 1
                                              : 0)
                                      ];
                              return target && target !== element
                                ? Message.Move({
                                    source: element.id,
                                    target: target.id,
                                  })
                                : undefined;
                            },
                            { preventDefault: true },
                          );
                      }
                      const edit = Message.Select({ id: element.id });
                      return item.children(
                        grip.children(Grip(h, { size: 16 })),
                        h.div
                          .class("min-w-0 flex-1 rounded-lg border p-1")
                          .style({
                            borderColor:
                              element.id === model.active
                                ? color(value.appearance.primary, "#4338ca")
                                : "transparent",
                          })
                          .children(
                            button(edit, disabled, "ghost")
                              .attr(
                                "aria-label",
                                `${copy.editElement}: ${copy[element.type]}`,
                              )
                              .children(
                                Edit(h, { size: 14 }),
                                copy[element.type],
                              ),
                            h.div
                              .class("px-2")
                              .style({
                                textAlign: element.alignment,
                                paddingTop: `${element.paddingTop}px`,
                                paddingBottom: `${element.paddingBottom}px`,
                              })
                              .children(
                                element.type === "text"
                                  ? element.id === model.active
                                    ? editText(
                                        `element-${element.id}`,
                                        copy.text,
                                        element.content,
                                        (content) =>
                                          Message.Content({
                                            id: element.id,
                                            content,
                                          }),
                                      )
                                    : h.div.class("space-y-1 text-sm").children(
                                        ...element.content.blocks.map((block) =>
                                          h.div
                                            .class(
                                              block.type === "heading"
                                                ? "text-xl font-semibold"
                                                : block.type === "bullet"
                                                  ? "ml-6 list-item list-disc"
                                                  : block.type === "numbered"
                                                    ? "ml-6 list-item list-decimal"
                                                    : "",
                                            )
                                            .children(
                                              ...block.content.map((inline) => {
                                                const content =
                                                  inline.type === "text"
                                                    ? inline.text
                                                    : `{{${variables.find(({ key }) => key === inline.key)?.label ?? inline.key}}}`;
                                                const text = h.span
                                                  .class(
                                                    `${inline.marks?.bold ? "font-bold " : ""}${inline.marks?.italic ? "italic " : ""}${inline.marks?.underline || inline.marks?.href ? "underline " : ""}${inline.type === "variable" ? "rounded bg-primary/10 px-1 font-mono text-primary" : ""}`,
                                                  )
                                                  .children(content);
                                                return inline.marks?.href &&
                                                  Schema.is(RichTextLink)(
                                                    inline.marks.href,
                                                  )
                                                  ? h.a
                                                      .attr(
                                                        "href",
                                                        inline.marks.href,
                                                      )
                                                      .children(text)
                                                  : text;
                                              }),
                                            ),
                                        ),
                                      )
                                  : element.type === "button"
                                    ? button(edit)
                                        .style({
                                          backgroundColor: color(
                                            value.appearance.primary,
                                            "#4338ca",
                                          ),
                                          color: color(
                                            value.appearance.primaryText,
                                            "#ffffff",
                                          ),
                                        })
                                        .children(element.label)
                                    : element.type === "code"
                                      ? button(edit)
                                          .class(
                                            "w-full font-mono tracking-widest",
                                          )
                                          .children(`{{${element.variable}}}`)
                                      : element.type === "image" ||
                                          element.type === "logo"
                                        ? Schema.is(EmailImageUrl)(element.src)
                                          ? h.img
                                              .class(emailEditorClasses.image)
                                              .attrs({
                                                src: element.src,
                                                width: String(element.width),
                                                alt: element.alt,
                                              })
                                          : Image(h, {
                                              size: 32,
                                              className: "mx-auto",
                                            })
                                        : element.type === "divider"
                                          ? h.hr.class("border-[#e5e7eb]")
                                          : element.type === "spacer"
                                            ? h.div
                                                .class(
                                                  "min-h-2 rounded border border-dashed",
                                                )
                                                .style({
                                                  height: `${element.height}px`,
                                                })
                                            : false,
                              ),
                          ),
                      );
                    }),
                  ),
              ),
          ),
        model.settingsOpen &&
          !!selected &&
          h.section
            .class(
              "space-y-3 rounded-xl border bg-popover p-4 text-popover-foreground",
            )
            .attr("aria-label", copy.properties)
            .children(
              h.div.class("flex items-center justify-between").children(
                h.h3
                  .class("text-sm font-semibold")
                  .children(copy[selected.type]),
                button(Message.Close(), false, "ghost")
                  .attr("aria-label", copy.close)
                  .children(X(h, { size: 16 })),
              ),
              h.div.class("grid grid-cols-2 gap-3").children(
                select(
                  copy.alignment,
                  selected.alignment,
                  choices(["left", "center", "right"]),
                  setting("alignment"),
                ),
                input(
                  copy.paddingTop,
                  selected.paddingTop,
                  setting("paddingTop"),
                  { type: "number", min: 0, max: 96 },
                ),
                input(
                  copy.paddingBottom,
                  selected.paddingBottom,
                  setting("paddingBottom"),
                  { type: "number", min: 0, max: 96 },
                ),
                ...(selected.type === "button"
                  ? [
                      input(copy.label, selected.label, setting("label")),
                      select(
                        copy.destination,
                        selected.destination.type === "variable"
                          ? selected.destination.key
                          : "__url",
                        [
                          { value: "__url", label: copy.url },
                          ...variables
                            .filter(({ type }) => type === "url")
                            .map(({ key, label }) => ({
                              value: key,
                              label,
                            })),
                        ],
                        setting("destination"),
                      ),
                      selected.destination.type === "url" &&
                        input(
                          copy.url,
                          selected.destination.url,
                          setting("url"),
                          { type: "url" },
                        ),
                    ]
                  : []),
                selected.type === "code" &&
                  select(
                    copy.variable,
                    selected.variable,
                    variables
                      .filter(({ type }) => type === "text")
                      .map(({ key, label }) => ({ value: key, label })),
                    setting("variable"),
                  ),
                ...(selected.type === "image" || selected.type === "logo"
                  ? [
                      input(copy.src, selected.src, setting("src"), {
                        type: "url",
                      }),
                      input(copy.alt, selected.alt, setting("alt")),
                      input(copy.width, selected.width, setting("width"), {
                        type: "number",
                        min: 32,
                        max: 560,
                      }),
                    ]
                  : []),
                selected.type === "spacer" &&
                  input(copy.height, selected.height, setting("height"), {
                    type: "number",
                    min: 0,
                    max: 96,
                  }),
              ),
              h.div.class("flex flex-wrap gap-2").children(
                Button(h, {
                  element: h.button.on("click", () =>
                    Message.Duplicate({
                      id: crypto.randomUUID(),
                      target: selected.id,
                    }),
                  ),
                  props: { disabled: disabled || max, type: "button" },
                  size: "sm",
                  variant: "outline",
                }).children(Copy(h, { size: 16 }), copy.duplicate),
                button(Message.Remove({ id: selected.id }), disabled, "ghost")
                  .class("text-destructive")
                  .children(Remove(h, { size: 16 }), copy.remove),
              ),
            ),
        h.p.class(emailEditorClasses.metadata).children(copy.local),
      );
    return h.div
      .class(emailEditorClasses.inspector)
      .attr("data-slot", "email-editor")
      .children(
        Tabs(h, {
          props: {
            value: model.mode,
            tabs: [{ value: "design" }, { value: "preview" }],
          },
          onEmit: {
            Selected: ({ value }) =>
              value === "design" || value === "preview"
                ? Message.Mode({ mode: value })
                : undefined,
          },
          view: (tabs) =>
            tabs.root(h.div.class("space-y-4")).children(
              tabs.list(h.div.class("flex gap-1")).children(
                ...(["design", "preview"] as const).map((value) =>
                  tabs
                    .tab({
                      element: h.button.class(
                        buttonVariants({
                          variant: model.mode === value ? "outline" : "ghost",
                          size: "sm",
                        }),
                      ),
                      value,
                    })
                    .children(value === "design" ? copy.edit : copy.preview),
                ),
              ),
              tabs
                .panel({ element: h.div, value: "design" })
                ?.children(design()),
              tabs
                .panel({ element: h.div, value: "preview" })
                ?.children(h.slots.preview),
            ),
        }),
        invalid &&
          h.p
            .attr("role", "alert")
            .class(emailEditorClasses.error)
            .children(copy.invalid),
      );
  },
});
