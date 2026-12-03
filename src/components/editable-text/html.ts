import { Redacted } from "effect";
import { Command } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import { Pencil } from "lucide";
import { Button } from "@/components/effectcn/button";
import { Input as TextInput } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { createLucideIcon, LoaderCircle, RotateCcw } from "@/lib/lucide-effect";
import { resolveEditableTextClasses } from "./classes";
import {
  canSaveEditableText,
  editableTextBehaviours,
  editableTextMessages,
  editableTextOptions,
  editableTextTransition,
  saveEditableDraft,
  EditableTextEvents,
  EditableTextMessage as Message,
} from "./index";

export { SaveEditableText } from "./index";
export type {
  EditableTextMessages,
  EditableTextSharedProps as EditableTextProps,
} from "./schema";

const PencilIcon = createLucideIcon(Pencil);
const Input = Html.ref("EditableTextInput", "input");
const Trigger = Html.ref("EditableTextTrigger", "button");

export const EditableText = Html.component({
  ...editableTextOptions,
  events: EditableTextEvents,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...editableTextBehaviours,
  update: ($, message) => {
    const next = editableTextTransition($.model, $.props, message);
    if (next === $.model) return next;
    if (message._tag === "Saved")
      return $.set(next).run(saveEditableDraft(next));
    if (message._tag === "Opened")
      return $.set(next).run(
        Command.asNoop(HtmlCommand.focus(Input, () => Message.Focused())),
        Command.asNoop(HtmlCommand.select(Input, () => Message.Focused())),
      );
    const focus = Command.asNoop(
      HtmlCommand.focus(Trigger, () => Message.Focused()),
    );
    if (message._tag === "Cancelled") return $.set(next).run(focus);
    if (message._tag === "Finished" && message.success)
      return $.set(next)
        .emit(EditableTextEvents.Saved({ value: message.value }))
        .run(focus);
    return next;
  },
  view: (h, model) => {
    const editableTextClasses = resolveEditableTextClasses(h.props.classes);
    const p = h.props;
    const copy = editableTextMessages(
      p.locale ?? h.reads.localeConfig?.locale,
      p.messages,
    );
    const id = h.id("draft");
    const pending = model.status === "pending";
    const failed = model.status === "error";
    const escape = ({ key, composing }: Html.KeyPayload) =>
      key === "Escape" && !composing && !pending
        ? Message.Cancelled()
        : undefined;
    return h.div
      .attrs({
        "data-slot": "editable-text",
        "data-state": model.status === "idle" ? "idle" : "editing",
      })
      .class(p.className)
      .children(
        model.status === "idle"
          ? Button(h, {
              variant: "ghost",
              class: editableTextClasses.editTrigger,
              props: { type: "button", disabled: p.disabled },
              onPress: Message.Opened(),
            })
              .ref(Trigger)
              .attrs({
                "data-component": "editable-text-trigger",
                "aria-label": `${copy.edit} ${p.label}`,
              })
              .children(
                h.span
                  .class(editableTextClasses.value)
                  .children(p.value || copy.empty),
                PencilIcon(h),
              )
          : h.div
              .class(editableTextClasses.form)
              .attr("data-slot", "editable-text-editor")
              .on("keydown", escape, { preventDefault: true })
              .children(
                h.label
                  .attr("for", id)
                  .class("text-sm font-medium")
                  .children(p.label),
                TextInput(h, {
                  props: {
                    value: Redacted.value(model.draft),
                    disabled: Boolean(p.disabled || pending),
                  },
                  onUpdate: ({ value }) =>
                    Message.Edited({ draft: Redacted.make(value) }),
                })
                  .ref(Input)
                  .attrs({
                    id,
                    type: "text",
                    maxlength: p.maxLength?.toString(),
                    "data-component": "editable-text-input",
                  })
                  .on(
                    "keydown",
                    (event) =>
                      event.key === "Enter" && !event.composing
                        ? Message.Saved()
                        : escape(event),
                    { preventDefault: true },
                  ),
                h.div.class(editableTextClasses.actions).children(
                  Button(h, {
                    props: {
                      type: "button",
                      disabled: !canSaveEditableText(model, p),
                    },
                    onPress: Message.Saved(),
                  })
                    .attr("aria-busy", pending ? "true" : "false")
                    .children(
                      pending
                        ? LoaderCircle(h, {
                            className: editableTextClasses.pendingIcon,
                          })
                        : failed
                          ? RotateCcw(h)
                          : undefined,
                      pending ? copy.pending : copy.save,
                    ),
                  Button(h, {
                    variant: "outline",
                    props: { type: "button", disabled: pending },
                    onPress: Message.Cancelled(),
                  }).children(copy.cancel),
                ),
                h.span
                  .attr("role", "status")
                  .class(failed ? editableTextClasses.error : "sr-only")
                  .children(failed ? copy.error : pending ? copy.pending : ""),
              ),
      );
  },
});
