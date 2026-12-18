// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { Effect, Redacted, Stream, SubscriptionRef } from "effect";
import { BrowserHost } from "effect/ui/html";
import { afterEach, beforeEach, vi } from "vitest";
import { encodeMarkdownDocument } from "@/components/markdown/schema";
import { makeConversationView } from "./html.experimental.usage";
import type {
  AgentWidgetIntent,
  AgentWidgetSnapshot,
} from "./html.experimental";

beforeEach(() => {
  vi.stubGlobal("CSS", {
    escape: (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
  });
});
afterEach(async () => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  vi.unstubAllGlobals();
});

it.effect("streams scoped snapshots and sends only host-owned intents", () =>
  Effect.gen(function* () {
    const target = document.body.appendChild(document.createElement("div"));
    yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
    const empty: AgentWidgetSnapshot = {
      messages: [],
      contextLocked: false,
      pending: false,
      availableReferences: [{ key: "manual", label: "Manual" }],
    };
    const snapshots = yield* SubscriptionRef.make(empty);
    const intents: AgentWidgetIntent[] = [];
    let closed = false;
    let failNext = true;
    const App = makeConversationView({
      snapshots: SubscriptionRef.changes(snapshots).pipe(
        Stream.ensuring(
          Effect.sync(() => {
            closed = true;
          }),
        ),
      ),
      dispatch: (intent) =>
        Effect.gen(function* () {
          intents.push(intent);
          if (failNext) {
            failNext = false;
            return yield* Effect.fail({
              _tag: "AgentWidgetHostFailure",
              reason: "unavailable",
            } as const);
          }
          switch (intent._tag) {
            case "Submit":
              return yield* SubscriptionRef.set(snapshots, {
                ...empty,
                pending: true,
              });
            case "DecideApproval":
              return yield* SubscriptionRef.update(snapshots, (state) => ({
                ...state,
                messages: state.messages.map((message) => ({
                  ...message,
                  tools: message.tools.map((tool) => ({
                    ...tool,
                    status: "denied" as const,
                  })),
                })),
              }));
          }
        }),
    });

    yield* Effect.scoped(
      Effect.gen(function* () {
        const root = yield* BrowserHost.mountEffect(App, {}, target, {
          head: false,
        });
        yield* root.adopted;
        const body = within(document.body);
        fireEvent.click(
          body.getByRole("button", { name: "Open AI Assistant" }),
        );
        const dialog = within(
          yield* Effect.promise(() => body.findByRole("dialog")),
        );
        const draft = dialog.getByRole<HTMLTextAreaElement>("textbox");
        const send = dialog.getByRole<HTMLButtonElement>("button", {
          name: "Send message",
        });
        yield* Effect.promise(() =>
          waitFor(() => expect(draft.disabled).toBe(false)),
        );
        fireEvent.click(dialog.getByText("References"));
        fireEvent.click(dialog.getByRole("checkbox", { name: "Manual" }));
        fireEvent.input(draft, { target: { value: "  Hello  " } });
        yield* Effect.promise(() =>
          waitFor(() => expect(send.disabled).toBe(false)),
        );
        fireEvent.submit(draft.form!);
        yield* Effect.promise(() => dialog.findByRole("alert"));
        expect(draft.value).toBe("  Hello  ");
        fireEvent.submit(draft.form!);
        yield* Effect.promise(() =>
          waitFor(() => {
            expect(dialog.getByRole("status").textContent).toBe("Working");
            expect(draft.value).toBe("");
          }),
        );
        expect(
          intents.map(
            (intent) => intent._tag === "Submit" && Redacted.value(intent.text),
          ),
        ).toEqual(["Hello", "Hello"]);
        expect(
          intents.map(
            (intent) => intent._tag === "Submit" && intent.referenceKeys,
          ),
        ).toEqual([["manual"], ["manual"]]);

        const message = {
          id: "reply",
          role: "assistant",
          text: "<b>Partial</b>",
          tools: [],
        } as const;
        yield* SubscriptionRef.set(snapshots, {
          ...empty,
          pending: true,
          messages: [message],
        });
        yield* Effect.promise(() => dialog.findByText("<b>Partial</b>"));
        expect(dialog.queryByText("Partial")).toBeNull();
        const approval: AgentWidgetSnapshot = {
          ...empty,
          messages: [
            {
              ...message,
              markdown: {
                html: "<p><strong>Final</strong><script>unsafe()</script></p>",
                document: encodeMarkdownDocument({
                  blocks: [
                    {
                      _tag: "Paragraph",
                      content: [
                        {
                          _tag: "Strong",
                          content: [{ _tag: "Text", value: "Final" }],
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
                  messageId: message.id,
                  toolCallId: "call",
                  approvalId: "approval",
                  name: "Update draft",
                  input: {},
                  metadata: { destructive: true },
                  status: "approval-required",
                },
              ],
            },
          ],
        };
        yield* SubscriptionRef.set(snapshots, approval);
        const cancel = yield* Effect.promise(() =>
          dialog.findByRole("button", { name: "Cancel" }),
        );
        expect(dialog.getByText("Final").tagName).toBe("STRONG");
        expect(dialog.queryByText("unsafe()")).toBeNull();
        expect(draft.disabled).toBe(true);
        fireEvent.click(cancel);
        yield* Effect.promise(() => dialog.findByText("Cancelled"));
        expect(intents.at(-1)).toEqual({
          _tag: "DecideApproval",
          approvalId: "approval",
          toolCallId: "call",
          approved: false,
        });
        yield* SubscriptionRef.set(snapshots, approval);
        fireEvent.click(
          yield* Effect.promise(() =>
            dialog.findByRole("button", { name: "Approve" }),
          ),
        );
        yield* Effect.promise(() =>
          waitFor(() =>
            expect(intents.at(-1)).toEqual({
              _tag: "DecideApproval",
              approvalId: "approval",
              toolCallId: "call",
              approved: true,
            }),
          ),
        );
      }),
    );
    expect(closed).toBe(true);
  }),
);
