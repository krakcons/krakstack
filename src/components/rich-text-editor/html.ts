import { Effect, Queue, Schema, Stream } from "effect";
import { Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Menu, Select } from "effect/ui/kit";
import { Editor, type Extensions } from "@tiptap/core";
import { Bold, Braces, Italic, Link2, Redo2, Underline, Undo2 } from "lucide";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { Input } from "@/components/effectcn/input";
import { MenuPopup, MenuPositioner } from "@/components/effectcn/menu";
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { createLucideIcon } from "@/lib/lucide-effect";
import { richTextExtensions, richTextValidation } from "@/lib/rich-text/tiptap";
import { resolveRichTextEditorClasses } from "./classes";
import {
  EditorAction,
  RichTextEditorMessage as Message,
  richTextEditorBehaviours,
  richTextEditorHtmlUpdate,
  richTextEditorMessages,
  richTextEditorOptions,
} from "./index";
import { RichTextEditorPropsSchema } from "./schema";
import {
  editorContentClass,
  readEditorStatus,
  refreshMentionLabels,
  replacementMeta,
  replaceRichText,
  runEditorAction,
} from "./engine";

export type {
  RichTextEditorSharedProps as RichTextEditorProps,
  RichTextEditorMessages,
} from "./schema";
export { RichTextEditorPropsSchema } from "./schema";
export { RichTextEditorEvents } from "./index";

const contentArgs = {
  props: RichTextEditorPropsSchema,
  request: richTextEditorOptions.model.fields.request,
  invalid: Schema.Boolean,
  errorId: Schema.String,
};

const icons = {
  bold: createLucideIcon(Bold),
  italic: createLucideIcon(Italic),
  underline: createLucideIcon(Underline),
  undo: createLucideIcon(Undo2),
  redo: createLucideIcon(Redo2),
  link: createLucideIcon(Link2),
};
const VariableIcon = createLucideIcon(Braces);
const blocks = ["paragraph", "heading", "bullet", "numbered"] as const;

export const makeRichTextEditor = (
  name: string,
  extensions?: (
    variables: () => NonNullable<
      typeof RichTextEditorPropsSchema.Type.variables
    >,
  ) => Extensions,
) => {
  const Attach = Mount.makeStream(
    `${name}.editor`,
    { args: contentArgs },
    (node: HTMLDivElement, initial, changes) =>
      Stream.callback<typeof Message.Type>((queue) =>
        Effect.gen(function* () {
          let current = initial;
          const variables = () => current.props.variables ?? [];
          const attributes = () => ({
            role: "textbox",
            "aria-multiline": "true",
            "aria-label": current.props.label,
            "aria-disabled": String(!!current.props.disabled),
            "aria-describedby": current.invalid ? current.errorId : "",
            class: `${editorContentClass} text-sm leading-relaxed`,
          });
          const send = (message: typeof Message.Type) =>
            Queue.offerUnsafe(queue, message);
          let lastStatus = "";
          const status = (editor: Editor) => {
            const next = readEditorStatus(editor);
            const key = JSON.stringify(next);
            if (key === lastStatus) return;
            lastStatus = key;
            send(Message.Status({ status: next }));
          };
          const editor = yield* Effect.acquireRelease(
            Effect.sync(
              () =>
                new Editor({
                  element: node,
                  content: current.props.value,
                  editable: !current.props.disabled,
                  extensions: [
                    ...(extensions?.(variables) ??
                      richTextExtensions({ variables })),
                    richTextValidation({
                      maxLength: () => current.props.maxLength,
                      onInvalid: (invalid) =>
                        send(Message.Invalid({ invalid })),
                    }),
                  ],
                  editorProps: { attributes: attributes() },
                  onUpdate: ({ editor }) =>
                    send(Message.Changed({ value: editor.getJSON() })),
                  onTransaction: ({ editor, transaction }) => {
                    if (transaction.getMeta(replacementMeta))
                      send(Message.Replaced());
                    status(editor);
                  },
                }),
            ),
            (editor) => Effect.sync(() => editor.destroy()),
          );
          status(editor);
          yield* Stream.runForEach(changes, (next) =>
            Effect.sync(() => {
              const previous = current;
              current = next;
              if (previous.props.value !== next.props.value)
                replaceRichText(editor, next.props.value);
              if (previous.props.disabled !== next.props.disabled)
                editor.setEditable(!next.props.disabled, false);
              if (
                previous.props.label !== next.props.label ||
                previous.props.disabled !== next.props.disabled ||
                previous.invalid !== next.invalid ||
                previous.errorId !== next.errorId
              ) {
                editor.setOptions({
                  editorProps: { attributes: attributes() },
                });
              }
              if (previous.props.variables !== next.props.variables)
                refreshMentionLabels(editor, variables());
              if (
                next.request &&
                next.request.serial !== previous.request?.serial
              )
                runEditorAction(editor, next.request.action, variables());
            }),
          );
        }),
      ),
  );

  return Html.component({
    ...richTextEditorOptions,
    name,
    reads: { localeConfig: krakstackLocaleRead },
  }).make({
    ...richTextEditorBehaviours,
    update: richTextEditorHtmlUpdate,
    view: (h, model) => {
      const richTextEditorClasses = resolveRichTextEditorClasses(
        h.props.classes,
      );
      const props = h.props;
      const copy = richTextEditorMessages(
        props.locale ?? h.reads.localeConfig?.locale ?? "en",
        props.messages,
      );
      const { status } = model;
      const disabled = !!props.disabled || !status.ready;
      const errorId = h.id("error");
      const format = (
        kind: (typeof EditorAction.Type & { _tag: "Format" })["kind"],
      ) => Message.Action({ action: EditorAction.Format({ kind }) });
      const blockItems = blocks.map((value) => ({
        value,
        label: copy[value],
      }));
      const variableItems = (props.variables ?? []).map(({ key, label }) => ({
        value: key,
        label,
      }));
      const iconButton = (
        key: keyof typeof icons,
        message: typeof Message.Type,
        pressed?: boolean,
        blocked = false,
      ) =>
        Button(h, {
          element: h.button.on("mousedown", () => undefined, {
            preventDefault: "always",
          }),
          size: "icon-sm",
          variant: pressed ? "secondary" : "ghost",
          props: { type: "button", disabled: disabled || blocked },
          onPress: message,
        })
          .attrs({
            title: copy[key],
            "aria-label": copy[key],
            "aria-pressed":
              pressed === undefined ? undefined : pressed ? "true" : "false",
          })
          .children(icons[key](h));
      const button = (
        label: string,
        message: typeof Message.Type,
        blocked = disabled,
      ) =>
        Button(h, {
          size: "sm",
          variant: "outline",
          props: { type: "button", disabled: blocked },
          onPress: message,
        }).children(label);
      return h.div
        .class(
          `bg-background text-foreground overflow-hidden rounded-xl border ${props.className ?? ""}`,
        )
        .attr("data-slot", "rich-text-editor")
        .children(
          h.div
            .attrs({ role: "group", "aria-label": copy.toolbar })
            .class(richTextEditorClasses.toolbar)
            .children(
              iconButton("undo", format("undo"), undefined, !status.undo),
              iconButton("redo", format("redo"), undefined, !status.redo),
              Select(h, {
                props: {
                  open: !disabled && model.toolbarPopup === "block",
                  value: status.block,
                  items: blockItems,
                  disabled,
                  align: "start",
                  alignItemWithTrigger: false,
                },
                onEmit: {
                  RequestedOpen: () =>
                    Message.SetToolbarPopup({ popup: "block", open: true }),
                  RequestedClose: () =>
                    Message.SetToolbarPopup({ popup: "block", open: false }),
                  Picked: ({ value }) => {
                    const kind = blocks.find((kind) => kind === value);
                    return kind ? format(kind) : undefined;
                  },
                  Settled: () => undefined,
                },
                view: (select) =>
                  h.div.children(
                    SelectTrigger(h, select, { size: "sm", class: "min-w-0" })
                      .attr("aria-label", copy.paragraph)
                      .children(SelectValue(h, select), SelectIcon(h, select)),
                    SelectPositioner(h, select).children(
                      SelectPopup(h, select, { size: "sm" }).children(
                        ...blockItems.map(({ value, label }) =>
                          SelectItem(h, select, { value }).children(
                            SelectItemText(h, select).children(label),
                            SelectItemIndicator(h, select, { value }),
                          ),
                        ),
                      ),
                    ),
                  ),
              }),
              iconButton("bold", format("bold"), status.bold),
              iconButton("italic", format("italic"), status.italic),
              iconButton("underline", format("underline"), status.underline),
              iconButton(
                "link",
                Message.ToggleLink(),
                model.linkOpen || status.href !== null,
              ),
              variableItems.length > 0 &&
                Menu(h, {
                  props: {
                    open: !disabled && model.toolbarPopup === "variable",
                    disabled,
                    align: "end",
                    items: variableItems,
                  },
                  onEmit: {
                    RequestedOpen: () =>
                      Message.SetToolbarPopup({
                        popup: "variable",
                        open: true,
                      }),
                    RequestedClose: () =>
                      Message.SetToolbarPopup({
                        popup: "variable",
                        open: false,
                      }),
                    Picked: ({ value }) =>
                      Message.Action({
                        action: EditorAction.Insert({ key: value }),
                      }),
                    Highlighted: () => undefined,
                    RequestedQuery: () => undefined,
                    Settled: () => undefined,
                  },
                  view: (menu) =>
                    h.div.class("ml-auto").children(
                      menu
                        .trigger({
                          element: h.button.class(
                            buttonVariants({ variant: "outline", size: "sm" }),
                          ),
                        })
                        .children(VariableIcon(h, { size: 16 }), copy.variable),
                      MenuPositioner(h, menu).children(
                        MenuPopup(h, menu).children(
                          ...variableItems.map(({ value, label }) =>
                            menu
                              .item({
                                element: h.div.class(
                                  "cursor-default rounded-sm px-2 py-1.5 outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
                                ),
                                value,
                              })
                              .children(label),
                          ),
                        ),
                      ),
                    ),
                }),
            ),
          model.linkOpen &&
            h.div.class(richTextEditorClasses.linkForm).children(
              h.label.class(richTextEditorClasses.linkField).children(
                copy.linkUrl,
                Input(h, {
                  props: { value: model.link, disabled },
                  onUpdate: ({ value }) => Message.EditLink({ link: value }),
                })
                  .attrs({
                    "aria-invalid": model.linkError ? "true" : "false",
                    placeholder: "https://",
                  })
                  .on("keydown", ({ key }) =>
                    key === "Enter"
                      ? Message.ApplyLink()
                      : key === "Escape"
                        ? Message.CloseLink()
                        : undefined,
                  ),
              ),
              button(copy.apply, Message.ApplyLink()),
              status.href !== null && button(copy.unlink, format("unlink")),
              button(copy.cancel, Message.CloseLink(), false),
              model.linkError &&
                h.p
                  .attr("role", "alert")
                  .class(richTextEditorClasses.linkError)
                  .children(copy.invalidLink),
            ),
          h.div.onMount(
            Attach({
              props,
              request: model.request,
              invalid: model.invalid,
              errorId,
            }).pipe(Mount.map((message) => message)),
          ),
          model.invalid &&
            h.p
              .attrs({ id: errorId, role: "alert" })
              .class(richTextEditorClasses.editorError)
              .children(copy.invalid),
        );
    },
  });
};

export const RichTextEditor = makeRichTextEditor("RichTextEditor");
