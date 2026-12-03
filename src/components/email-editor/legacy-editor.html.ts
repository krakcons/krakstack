import { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { EditorState } from "@tiptap/pm/state";
import { Effect, Option, Queue, Schema, Stream } from "effect";
import { Mount, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { Input, inputVariants } from "@/components/effectcn/input";
import {
  RichTextBlockKind,
  RichTextDocument,
  RichTextLink,
  RichTextVariable,
} from "@/lib/email-document/legacy-rich-text/schema";
import {
  fromTiptapDocument,
  richTextExtensions,
  toTiptapDocument,
} from "@/lib/email-document/legacy-rich-text/tiptap";
import { richTextEditorMessages } from "@/components/rich-text-editor";

const Props = Schema.Struct({
  value: RichTextDocument,
  label: Schema.String,
  locale: Schema.String,
  variables: Schema.Array(RichTextVariable),
  disabled: Schema.Boolean,
  singleLine: Schema.Boolean,
}).annotate({ identifier: "EmailEditorLegacyTextProps" });
const Action = UiSchema.TaggedEnum({
  Insert: { key: Schema.String },
  Format: {
    kind: Schema.Literals([
      "bold",
      "italic",
      "underline",
      "undo",
      "redo",
      "unlink",
    ]),
  },
  Block: { kind: RichTextBlockKind },
  Link: { href: RichTextLink },
}).annotate({ identifier: "EmailEditorLegacyTextAction" });
const Events = UiSchema.TaggedEnum({
  Changed: { value: RichTextDocument },
}).annotate({ identifier: "EmailEditorLegacyTextEvents" });
const Status = Schema.Struct({
  undo: Schema.Boolean,
  redo: Schema.Boolean,
  bold: Schema.Boolean,
  italic: Schema.Boolean,
  underline: Schema.Boolean,
  link: Schema.String,
  block: RichTextBlockKind,
});
const Message = UiSchema.TaggedEnum({
  Changed: { value: RichTextDocument },
  Status: { status: Status },
  Invalid: { invalid: Schema.Boolean },
  Action: { action: Action },
  ToggleLink: {},
  EditLink: { value: Schema.String },
  ApplyLink: {},
  CloseLink: {},
}).annotate({ identifier: "EmailEditorLegacyTextMessage" });
const Request = Schema.NullOr(
  Schema.Struct({ serial: Schema.Int, action: Action }),
);
const Attach = Mount.makeStream(
  "EmailEditor.legacyEditor",
  {
    args: {
      props: Props,
      request: Request,
      errorId: Schema.String,
      invalid: Schema.Boolean,
    },
  },
  (node: HTMLDivElement, initial, changes) =>
    Stream.callback<typeof Message.Type>((queue) =>
      Effect.gen(function* () {
        let current = initial;
        let lastStatus = "";
        const send = (message: typeof Message.Type) =>
          Queue.offerUnsafe(queue, message);
        const getStatus = (editor: Editor) => {
          const status = {
            undo: editor.can().undo(),
            redo: editor.can().redo(),
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            link: editor.getAttributes("link").href ?? "",
            block: Schema.decodeUnknownSync(RichTextBlockKind)(
              editor.getAttributes("paragraph").kind ?? "paragraph",
            ),
          };
          const key = JSON.stringify(status);
          if (key !== lastStatus) {
            lastStatus = key;
            send(Message.Status({ status }));
          }
        };
        const attrs = () => ({
          role: "textbox",
          "aria-label": current.props.label,
          "aria-multiline": String(!current.props.singleLine),
          "aria-describedby": current.invalid ? current.errorId : "",
          class: `${current.props.singleLine ? "min-h-8" : "min-h-24"} px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`,
        });
        const editor = yield* Effect.acquireRelease(
          Effect.sync(
            () =>
              new Editor({
                element: node,
                editable: !current.props.disabled,
                content: toTiptapDocument(
                  current.props.value,
                  current.props.singleLine,
                ),
                extensions: richTextExtensions({
                  singleLine: initial.props.singleLine,
                  maxLength: () => (initial.props.singleLine ? 200 : undefined),
                  variables: () => current.props.variables,
                  onInvalid: (invalid) => send(Message.Invalid({ invalid })),
                }),
                editorProps: {
                  attributes: attrs(),
                  ...(initial.props.singleLine
                    ? {
                        handlePaste: (_view, event) => {
                          const text =
                            event.clipboardData
                              ?.getData("text/plain")
                              .replace(/[\r\n]+/g, " ") ?? "";
                          if (text)
                            editor.commands.insertContent(
                              text
                                .replaceAll("&", "&amp;")
                                .replaceAll("<", "&lt;")
                                .replaceAll(">", "&gt;"),
                            );
                          return true;
                        },
                      }
                    : {}),
                },
                onUpdate: ({ editor }) => {
                  const value = fromTiptapDocument(editor.state.doc);
                  if (Option.isSome(value))
                    send(Message.Changed({ value: value.value }));
                },
                onTransaction: ({ editor }) => getStatus(editor),
              }),
          ),
          (editor) => Effect.sync(() => editor.destroy()),
        );
        getStatus(editor);
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            const previous = current;
            current = next;
            const incoming = editor.schema.nodeFromJSON(
              toTiptapDocument(current.props.value, current.props.singleLine),
            );
            if (
              !editor.state.doc.eq(incoming) &&
              previous.props.value !== next.props.value
            ) {
              editor.view.updateState(
                EditorState.create({
                  schema: editor.schema,
                  doc: incoming,
                  plugins: editor.state.plugins,
                }),
              );
              getStatus(editor);
              send(Message.Invalid({ invalid: false }));
            }
            if (previous.props.disabled !== next.props.disabled)
              editor.setEditable(!next.props.disabled, false);
            editor.setOptions({
              editorProps: {
                ...editor.options.editorProps,
                attributes: attrs(),
              },
            });
            if (previous.props.variables !== next.props.variables) {
              for (const chip of editor.view.dom.querySelectorAll(
                "[data-rich-variable]",
              )) {
                const key = chip.getAttribute("data-rich-variable");
                const text = `{{${current.props.variables.find((variable) => variable.key === key)?.label ?? key}}}`;
                if (text !== chip.textContent) chip.textContent = text;
              }
            }
            if (
              !next.request ||
              next.request.serial === previous.request?.serial ||
              !editor.isEditable
            )
              return;
            const { action } = next.request;
            const chain = editor.chain().focus();
            switch (action._tag) {
              case "Insert":
                editor.view.dispatch(closeHistory(editor.state.tr));
                editor
                  .chain()
                  .focus()
                  .insertContent({
                    type: "variable",
                    attrs: { key: action.key },
                  })
                  .run();
                editor.view.dispatch(closeHistory(editor.state.tr));
                break;
              case "Link":
                chain
                  .extendMarkRange("link")
                  .setLink({ href: action.href })
                  .run();
                break;
              case "Block":
                chain
                  .updateAttributes("paragraph", { kind: action.kind })
                  .run();
                break;
              case "Format":
                switch (action.kind) {
                  case "undo":
                    chain.undo().run();
                    break;
                  case "redo":
                    chain.redo().run();
                    break;
                  case "bold":
                    chain.toggleBold().run();
                    break;
                  case "italic":
                    chain.toggleItalic().run();
                    break;
                  case "underline":
                    chain.toggleUnderline().run();
                    break;
                  case "unlink":
                    chain.extendMarkRange("link").unsetLink().run();
                    break;
                }
            }
          }),
        );
      }),
    ),
);

export const LegacyEditor = Html.component({
  name: "EmailEditorLegacyText",
  props: Props,
  message: Message,
  events: Events,
  restore: false,
  model: Schema.Struct({
    status: Status,
    request: Request,
    invalid: Schema.Boolean,
    linkOpen: Schema.Boolean,
    link: Schema.String,
    linkError: Schema.Boolean,
  }).annotate({ identifier: "EmailEditorLegacyTextModel" }),
}).make({
  init: () => ({
    status: {
      undo: false,
      redo: false,
      bold: false,
      italic: false,
      underline: false,
      link: "",
      block: "paragraph",
    },
    request: null,
    invalid: false,
    linkOpen: false,
    link: "",
    linkError: false,
  }),
  update: {
    Changed: ($, { value }) => $.set($.model).emit(Events.Changed({ value })),
    Status: ($, { status }) => $.evolve({ status }),
    Invalid: ($, { invalid }) => $.evolve({ invalid }),
    Action: ($, { action }) =>
      $.props.disabled
        ? $.model
        : $.evolve({
            request: { serial: ($.model.request?.serial ?? 0) + 1, action },
            linkOpen:
              action._tag === "Format" && action.kind === "unlink"
                ? false
                : $.model.linkOpen,
          }),
    ToggleLink: ($) =>
      $.evolve({
        linkOpen: !$.model.linkOpen,
        linkError: false,
        link: $.model.status.link,
      }),
    EditLink: ($, { value }) => $.evolve({ link: value }),
    ApplyLink: ($) =>
      Schema.is(RichTextLink)($.model.link)
        ? $.evolve({
            linkOpen: false,
            request: {
              serial: ($.model.request?.serial ?? 0) + 1,
              action: Action.Link({ href: $.model.link }),
            },
          })
        : $.evolve({ linkError: true }),
    CloseLink: ($) => $.evolve({ linkOpen: false }),
  },
  view: (h, model) => {
    const props = h.props;
    const copy = richTextEditorMessages(props.locale);
    const errorId = h.id("error");
    const action = (action: typeof Action.Type) => Message.Action({ action });
    const format = (kind: (typeof Action.Type & { _tag: "Format" })["kind"]) =>
      action(Action.Format({ kind }));
    const button = (
      label: string,
      onPress: typeof Message.Type,
      disabled = props.disabled,
      pressed?: boolean,
    ) =>
      Button(h, {
        element: h.button.on("mousedown", () => undefined, {
          preventDefault: "always",
        }),
        size: "sm",
        variant: pressed ? "secondary" : "ghost",
        props: { type: "button", disabled },
        onPress,
      })
        .attr(
          "aria-pressed",
          pressed === undefined ? undefined : pressed ? "true" : "false",
        )
        .children(label);
    return h.div.class("overflow-hidden rounded-lg border").children(
      h.div
        .attrs({ role: "group", "aria-label": copy.toolbar })
        .class("flex flex-wrap items-center gap-1 border-b bg-muted/30 p-1")
        .children(
          button(
            copy.undo,
            format("undo"),
            !model.status.undo || props.disabled,
          ),
          button(
            copy.redo,
            format("redo"),
            !model.status.redo || props.disabled,
          ),
          !props.singleLine &&
            h.select
              .class("rounded border bg-background px-1 text-xs")
              .attr("aria-label", copy.paragraph)
              .disabled(props.disabled)
              .on("change", ({ value }) =>
                Schema.is(RichTextBlockKind)(value)
                  ? action(Action.Block({ kind: value }))
                  : undefined,
              )
              .children(
                ...(
                  ["paragraph", "heading", "bullet", "numbered"] as const
                ).map((kind) =>
                  h.option
                    .attrs({
                      value: kind,
                      selected: kind === model.status.block ? "" : undefined,
                    })
                    .children(copy[kind]),
                ),
              ),
          ...(!props.singleLine
            ? (["bold", "italic", "underline"] as const).map((kind) =>
                button(
                  copy[kind],
                  format(kind),
                  props.disabled,
                  model.status[kind],
                ),
              )
            : []),
          !props.singleLine &&
            button(
              copy.link,
              Message.ToggleLink(),
              props.disabled,
              model.linkOpen || !!model.status.link,
            ),
          !!props.variables.length &&
            h.select
              .key(`variable-${model.request?.serial ?? 0}`)
              .class(inputVariants({ size: "sm", class: "ml-auto w-auto" }))
              .attr("aria-label", copy.variable)
              .disabled(props.disabled)
              .on("change", ({ value }) =>
                value ? action(Action.Insert({ key: value })) : undefined,
              )
              .children(
                h.option
                  .attrs({ value: "", selected: "" })
                  .children(copy.variable),
                ...props.variables.map(({ key, label }) =>
                  h.option.key(key).attr("value", key).children(label),
                ),
              ),
        ),
      model.linkOpen &&
        h.div.class("flex flex-wrap items-end gap-1 border-b p-2").children(
          h.label.class("grid text-xs").children(
            copy.linkUrl,
            Input(h, {
              size: "sm",
              props: { value: model.link },
              onUpdate: ({ value }) => Message.EditLink({ value }),
            }),
          ),
          button(copy.apply, Message.ApplyLink()),
          !!model.status.link && button(copy.unlink, format("unlink")),
          button(copy.cancel, Message.CloseLink(), false),
          model.linkError &&
            h.p
              .attr("role", "alert")
              .class("text-destructive text-xs")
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
          .class("px-3 text-destructive text-xs")
          .children(copy.invalid),
    );
  },
});
