// The host API and inline controls are experimental; not a registry entry.
import { Redacted } from "effect";
import { Html } from "effect/ui/html";
import { Dialog } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { inputVariants } from "@/components/effectcn/input";
import {
  DialogBackdrop,
  DialogCloseIcon,
  DialogDescription,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { MarkdownContent } from "@/components/markdown/html";
import {
  AgentWidgetMessage as Message,
  agentToolInput,
  agentWidgetBehaviours,
  agentWidgetHtmlMessages,
  agentWidgetOptions,
  canCompose,
  canSelectReference,
  canSend,
  readAgentWidgetSnapshot,
} from "./index";

export {
  agentWidgetSnapshots,
  ConversationHost,
  type AgentWidgetHost,
  type AgentWidgetHostFailure,
  type AgentWidgetSnapshot,
} from "./index";
export type { AgentWidgetIntent, AgentWidgetSharedProps } from "./schema";

export const AgentWidget = Html.component({
  ...agentWidgetOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...agentWidgetBehaviours,
  view: (h, model) => {
    const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = agentWidgetHtmlMessages(locale);
    const snapshot = readAgentWidgetSnapshot(model);
    const compose = canCompose(model);
    const busy = !!model.sending || model.disconnected;
    const error =
      model.deliveryFailed || model.disconnected
        ? copy.errors.unavailable
        : snapshot?.error && copy.errors[snapshot.error];
    const references =
      snapshot?.availableReferences.filter(
        ({ key }) => key !== snapshot.context?.key,
      ) ?? [];

    return Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.OpenChanged({ open: true }),
        RequestedClose: () => Message.OpenChanged({ open: false }),
        Settled: () => undefined,
      },
      view: (dialog) =>
        h.div.children(
          dialog
            .trigger(h.button.class(buttonVariants({ variant: "outline" })))
            .children(copy.open),
          dialog.portal(h.div)?.children(
            DialogBackdrop(h, dialog),
            DialogViewport(h, dialog).children(
              DialogPopup(h, dialog, {
                class: model.maximized
                  ? "h-full max-w-5xl"
                  : "h-[36rem] max-w-xl",
              }).children(
                DialogTitle(h, dialog, { class: "pr-8" }).children(copy.title),
                DialogDescription(h, dialog).children(copy.description),
                DialogCloseIcon(h, dialog, { label: copy.close }),
                h.div.class("flex gap-2").children(
                  Button(h, {
                    variant: "ghost",
                    size: "sm",
                    onPress: Message.ToggleMaximize(),
                  }).children(model.maximized ? copy.restore : copy.maximize),
                  Button(h, {
                    variant: "ghost",
                    size: "sm",
                    props: { disabled: !snapshot || busy },
                    onPress: Message.Reset(),
                  }).children(copy.reset),
                ),
                snapshot?.context &&
                  h.div.class("flex items-center gap-2").children(
                    h.span.children(snapshot.context.label),
                    !snapshot.contextLocked &&
                      Button(h, {
                        variant: "outline",
                        size: "sm",
                        props: { disabled: !compose },
                        onPress: Message.RemoveContext(),
                      }).children(copy.removeContext),
                  ),
                h.div
                  .class(
                    "min-h-0 flex-1 overflow-auto rounded-md border p-3 focus-visible:outline-ring",
                  )
                  .attrs({
                    tabindex: "0",
                    role: "region",
                    "aria-label": copy.conversation,
                  })
                  .children(
                    !snapshot?.messages.length &&
                      !error &&
                      h.p.children(copy.welcome),
                    h.ol.class("m-0 list-none space-y-4 p-0").children(
                      snapshot?.messages.map((message) =>
                        h.li
                          .key(message.id)
                          .class("min-w-0 space-y-2")
                          .children(
                            h.p
                              .class(
                                "text-muted-foreground text-xs font-medium",
                              )
                              .children(
                                message.role === "user" ? copy.you : copy.title,
                              ),
                            message.role === "assistant" &&
                              message.markdown?.document
                              ? MarkdownContent(h, {
                                  props: {
                                    document: message.markdown.document,
                                    codeBlocks: message.markdown.codeBlocks,
                                    locale,
                                  },
                                })
                              : h.p
                                  .class("break-words whitespace-pre-wrap")
                                  .children(message.text),
                            message.tools.length > 0 &&
                              h.ul
                                .attr("aria-label", copy.toolActivity)
                                .class("space-y-2")
                                .children(
                                  message.tools.map((tool) => {
                                    const approvalId = tool.approvalId;
                                    return h.li
                                      .key(tool.toolCallId)
                                      .class("space-y-2 rounded-md border p-2")
                                      .children(
                                        h.p
                                          .class("font-medium")
                                          .children(
                                            tool.metadata.title ?? tool.name,
                                          ),
                                        tool.metadata.description &&
                                          h.p.children(
                                            tool.metadata.description,
                                          ),
                                        tool.input !== undefined &&
                                          h.details.children(
                                            h.summary.children(copy.viewMore),
                                            h.pre
                                              .class("overflow-auto")
                                              .children(
                                                agentToolInput(tool.input),
                                              ),
                                          ),
                                        tool.metadata.destructive &&
                                          h.p
                                            .class("text-destructive")
                                            .children(
                                              copy.approvalDestructiveLabel,
                                            ),
                                        tool.status === "running" &&
                                          h.p.children(copy.toolRunning),
                                        tool.status === "failed" &&
                                          h.p.children(copy.toolFailed),
                                        tool.status === "denied" &&
                                          h.p.children(copy.toolDenied),
                                        tool.status === "approved" &&
                                          h.p.children(copy.approved),
                                        tool.status === "completed" &&
                                          h.p.children(copy.completed),
                                        tool.status === "approval-required" &&
                                          h.div.class("space-y-2").children(
                                            h.p.children(
                                              tool.metadata.destructive
                                                ? copy.approvalDestructive
                                                : copy.approvalRequired,
                                            ),
                                            approvalId &&
                                              h.div
                                                .class("flex gap-2")
                                                .children(
                                                  ...[false, true].map(
                                                    (approved) =>
                                                      Button(h, {
                                                        variant: approved
                                                          ? tool.metadata
                                                              .destructive
                                                            ? "destructive"
                                                            : "default"
                                                          : "outline",
                                                        size: "sm",
                                                        props: {
                                                          disabled:
                                                            snapshot.pending ||
                                                            busy,
                                                        },
                                                        onPress:
                                                          Message.Approval({
                                                            approvalId,
                                                            toolCallId:
                                                              tool.toolCallId,
                                                            approved,
                                                          }),
                                                      }).children(
                                                        approved
                                                          ? copy.approve
                                                          : copy.cancel,
                                                      ),
                                                  ),
                                                ),
                                          ),
                                      );
                                  }),
                                ),
                          ),
                      ),
                    ),
                  ),
                h.p
                  .attr("role", "status")
                  .children(snapshot?.pending && copy.toolRunning),
                error &&
                  h.p
                    .attr("role", "alert")
                    .class("text-destructive")
                    .children(error),
                h.form
                  .class("grid gap-2")
                  .on("submit", () => Message.Send())
                  .children(
                    dialog.initialFocus(
                      h.textarea
                        .class(inputVariants({ class: "h-auto min-h-16 py-2" }))
                        .attrs({
                          placeholder: copy.placeholder,
                          "aria-label": copy.placeholder,
                          maxlength: "4000",
                        })
                        .disabled(!compose)
                        .value(Redacted.value(model.draft))
                        .on("input", ({ value }) =>
                          Message.DraftChanged({ value: Redacted.make(value) }),
                        ),
                    ),
                    references.length > 0 &&
                      h.details.children(
                        h.summary.children(copy.references),
                        h.div.class("max-h-24 overflow-auto").children(
                          references.map(({ key, label }) =>
                            h.label
                              .key(key)
                              .class("flex items-center gap-2")
                              .children(
                                h.input
                                  .attrs({ type: "checkbox" })
                                  .checked(model.references.includes(key))
                                  .disabled(!canSelectReference(model, key))
                                  .on("change", () =>
                                    Message.ReferenceToggled({ key }),
                                  ),
                                label,
                              ),
                          ),
                        ),
                      ),
                    h.div.class("flex gap-2").children(
                      Button(h, {
                        props: { type: "submit", disabled: !canSend(model) },
                      }).children(copy.send),
                      snapshot?.pending &&
                        Button(h, {
                          variant: "outline",
                          props: { disabled: busy },
                          onPress: Message.Interrupt(),
                        }).children(copy.stop),
                    ),
                  ),
              ),
            ),
          ),
        ),
    });
  },
});
