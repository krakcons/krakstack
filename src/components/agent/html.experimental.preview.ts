import {
  Effect,
  Fiber,
  Layer,
  Redacted,
  Schema,
  SubscriptionRef,
} from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { encodeMarkdownDocument } from "@/components/markdown/schema";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import {
  AgentWidget,
  ConversationHost,
  type AgentWidgetHost,
  type AgentWidgetSnapshot,
} from "./html.experimental";

const demo = Layer.unwrap(
  Effect.gen(function* () {
    const context = {
      key: "course:customer-onboarding",
      label: m.home_preview_template(),
    };
    const initial: AgentWidgetSnapshot = {
      context,
      contextLocked: false,
      pending: false,
      messages: [],
      availableReferences: [
        { key: "document:product-requirements", label: m.home_nav_docs() },
      ],
    };
    const state = yield* SubscriptionRef.make(initial);
    const scope = yield* Effect.scope;
    let active: Fiber.Fiber<void> | undefined;
    let nextId = 0;

    const reject = Effect.fail({
      _tag: "AgentWidgetHostFailure",
      reason: "stale",
    } as const);
    const dispatch: AgentWidgetHost["dispatch"] = (intent) =>
      Effect.gen(function* () {
        const current = yield* SubscriptionRef.get(state);
        switch (intent._tag) {
          case "Submit": {
            if (
              current.pending ||
              current.messages.some(({ tools }) =>
                tools.some((tool) => tool.status === "approval-required"),
              ) ||
              intent.referenceKeys.some(
                (key) =>
                  !current.availableReferences.some(
                    (reference) => reference.key === key,
                  ),
              )
            )
              return yield* reject;
            const id = String(++nextId);
            const request = {
              id: `${id}:user`,
              role: "user",
              text: Redacted.value(intent.text),
              tools: [],
            } as const;
            const started = {
              ...current,
              pending: true,
              contextLocked: true,
              messages: [...current.messages, request],
            };
            yield* SubscriptionRef.set(state, started);
            const labels = intent.referenceKeys.flatMap((key) =>
              current.availableReferences
                .filter((reference) => reference.key === key)
                .map(({ label }) => label),
            );
            const text = labels.length
              ? m.agent_preview_response_references({
                  references: labels.join(", "),
                })
              : m.agent_preview_markdown_response();
            active = yield* Effect.gen(function* () {
              yield* Effect.sleep("400 millis");
              const replying = {
                ...started,
                messages: [
                  ...started.messages,
                  {
                    id,
                    role: "assistant" as const,
                    text: text.slice(0, 18),
                    tools: [],
                  },
                ],
              };
              yield* SubscriptionRef.set(state, replying);
              yield* Effect.sleep("400 millis");
              yield* SubscriptionRef.set(state, {
                ...replying,
                pending: false,
                messages: [
                  ...started.messages,
                  {
                    id,
                    role: "assistant",
                    text,
                    markdown: {
                      // A trusted demo translation, not conversation input.
                      html: `<p><strong>${text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</strong></p>`,
                      document: encodeMarkdownDocument({
                        blocks: [
                          {
                            _tag: "Paragraph",
                            content: [
                              {
                                _tag: "Strong",
                                content: [{ _tag: "Text", value: text }],
                              },
                            ],
                          },
                        ],
                      }),
                      codeBlocks: [],
                    },
                    tools: [
                      {
                        type: "tool-call",
                        messageId: id,
                        toolCallId: `${id}:tool`,
                        approvalId: `${id}:approval`,
                        status: "approval-required",
                        name: "updateDraft",
                        input: { preview: true },
                        metadata: {
                          title: m.agent_preview_update_tool(),
                          destructive: false,
                        },
                      },
                    ],
                  },
                ],
              });
            }).pipe(Effect.forkIn(scope));
            return;
          }
          case "DecideApproval": {
            const pending = current.messages.find(({ tools }) =>
              tools.some(
                (tool) =>
                  tool.status === "approval-required" &&
                  tool.approvalId === intent.approvalId &&
                  tool.toolCallId === intent.toolCallId,
              ),
            );
            if (!pending || current.pending) return yield* reject;
            yield* SubscriptionRef.set(state, {
              ...current,
              messages: current.messages
                .map((message) =>
                  message.id === pending.id
                    ? {
                        ...message,
                        tools: message.tools.map((tool) =>
                          tool.toolCallId === intent.toolCallId
                            ? {
                                ...tool,
                                status: intent.approved
                                  ? ("completed" as const)
                                  : ("denied" as const),
                              }
                            : tool,
                        ),
                      }
                    : message,
                )
                .concat({
                  id: `${pending.id}:decision`,
                  role: "assistant",
                  text: intent.approved
                    ? m.agent_preview_approved_response()
                    : m.agent_preview_denied_response(),
                  tools: [],
                }),
            });
            return;
          }
          case "Interrupt":
          case "Reset":
            if (active) yield* Fiber.interrupt(active);
            yield* SubscriptionRef.set(
              state,
              intent._tag === "Reset"
                ? initial
                : { ...current, pending: false },
            );
            return;
          case "RemoveContext": {
            if (current.contextLocked) return yield* reject;
            const { context: _context, ...next } = current;
            yield* SubscriptionRef.set(state, next);
            return;
          }
        }
      });
    return ConversationHost.layer({
      snapshots: SubscriptionRef.changes(state),
      dispatch,
    });
  }),
);

const Widget = AgentWidget.pipe(Component.provide(demo, { local: true }));

export const Preview = Html.component({
  name: "ExperimentalAgentPreview",
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.children(
      h.p
        .class("text-muted-foreground mb-3 text-sm")
        .children(m.agent_preview_demo_description()),
      Widget(h, { props: { locale: getLocale() } }),
    ),
});
