import { Context, Effect, Layer, Redacted, Schema, Stream } from "effect";
import { AtomRegistry } from "effect/reactivity";
import type { Atom } from "effect/reactivity";
import { Command, Component, Subscription, UiSchema } from "effect/ui";
import type { AgentState } from "@/services/agent/client/atom";
import { AGENT_REFERENCE_LIMIT } from "@/services/agent/schema";
import {
  AgentWidgetDraftSchema,
  AgentWidgetIntentSchema,
  AgentWidgetSharedPropsSchema,
  AgentWidgetSnapshotSchema,
  AgentWidgetTextSchema,
  type AgentWidgetIntent,
  type AgentWidgetSharedProps,
} from "./schema";

/** One binding per conversation scope. The host must validate every intent. */
export interface AgentWidgetHost {
  readonly snapshots: Stream.Stream<AgentWidgetSnapshot>;
  readonly dispatch: (
    intent: AgentWidgetIntent,
  ) => Effect.Effect<void, AgentWidgetHostFailure>;
}
export type AgentWidgetSnapshot = typeof AgentWidgetSnapshotSchema.Type;
export type AgentWidgetReferenceSummary =
  AgentWidgetSnapshot["availableReferences"][number];
export type AgentWidgetHostFailure = {
  readonly _tag: "AgentWidgetHostFailure";
  readonly reason: "stale" | "unavailable";
};

/** The atom and projection stay host-owned, and toStream releases its observer on interruption. */
export const agentWidgetSnapshots = <Resource>(
  registry: AtomRegistry.AtomRegistry,
  atom: Atom.Atom<AgentState<Resource>>,
  visible: (state: AgentState<Resource>) => AgentWidgetSnapshot,
): Stream.Stream<AgentWidgetSnapshot> =>
  Stream.map(AtomRegistry.toStream(registry, atom), visible);

export class ConversationHost extends Context.Service<
  ConversationHost,
  AgentWidgetHost
>()("agent/ConversationHost") {
  static layer = (host: AgentWidgetHost) =>
    Layer.merge(
      Layer.succeed(ConversationHost, host),
      DispatchIntent.toLayer(({ intent }) =>
        Effect.suspend(() => host.dispatch(intent)).pipe(
          Effect.match({
            onSuccess: () => AgentWidgetMessage.Delivered({ success: true }),
            onFailure: () => AgentWidgetMessage.Delivered({ success: false }),
          }),
        ),
      ),
    );
}

export const hasPendingApproval = (messages: AgentWidgetSnapshot["messages"]) =>
  messages.some((message) =>
    message.tools.some((tool) => tool.status === "approval-required"),
  );

export const agentDraftText = (input: string) => input.trim();

export const agentToolInput = (input: unknown) =>
  JSON.stringify(input, null, 2) ?? String(input);

export const canSelectReference = (model: AgentWidgetModel, key: string) =>
  canCompose(model) &&
  (model.references.includes(key) ||
    model.references.length < AGENT_REFERENCE_LIMIT);

export const defaultMessages = {
  en: {
    approve: "Approve",
    approved: "Approved",
    approvalDestructive:
      "This may permanently remove data. Check the action before continuing.",
    approvalDestructiveLabel: "Destructive",
    approvalRequired:
      "The assistant needs your confirmation before making this change.",
    cancel: "Cancel",
    close: "Close",
    completed: "Completed",
    conversation: "Conversation",
    description: "Ask questions and use available tools to get things done.",
    errors: {
      "invalid-request":
        "The request could not be processed. Start a new conversation and try again.",
      "stream-failed": "The response was interrupted. Please try again.",
      unavailable: "The assistant is currently unavailable.",
    },
    maximize: "Maximize assistant",
    open: "Open AI Assistant",
    placeholder: "Ask a question...",
    removeContext: "Remove context",
    references: "References",
    reset: "New conversation",
    restore: "Restore assistant window",
    send: "Send message",
    stop: "Stop response",
    title: "AI Assistant",
    toolActivity: "Tool activity",
    toolDenied: "Cancelled",
    toolFailed: "Failed",
    toolRunning: "Working",
    viewMore: "View more",
    welcome: "How can I help?",
    you: "You",
  },
  fr: {
    approve: "Approuver",
    approved: "Approuvé",
    approvalDestructive:
      "Cette action peut supprimer définitivement des données. Vérifiez-la avant de continuer.",
    approvalDestructiveLabel: "Destructif",
    approvalRequired:
      "L'assistant a besoin de votre confirmation avant d'effectuer cette modification.",
    cancel: "Annuler",
    close: "Fermer",
    completed: "Terminé",
    conversation: "Conversation",
    description:
      "Posez des questions et utilisez les outils disponibles pour accomplir vos tâches.",
    errors: {
      "invalid-request":
        "La demande n'a pas pu être traitée. Commencez une nouvelle conversation et réessayez.",
      "stream-failed": "La réponse a été interrompue. Veuillez réessayer.",
      unavailable: "L'assistant est actuellement indisponible.",
    },
    maximize: "Agrandir l'assistant",
    open: "Ouvrir l'assistant IA",
    placeholder: "Posez une question...",
    removeContext: "Supprimer le contexte",
    references: "Références",
    reset: "Nouvelle conversation",
    restore: "Restaurer la fenêtre de l'assistant",
    send: "Envoyer le message",
    stop: "Arrêter la réponse",
    title: "Assistant IA",
    toolActivity: "Activité des outils",
    toolDenied: "Annulé",
    toolFailed: "Échec",
    toolRunning: "En cours",
    viewMore: "Voir plus",
    welcome: "Comment puis-je vous aider?",
    you: "Vous",
  },
};
export const agentWidgetHtmlMessages = (locale: string) =>
  locale.split("-")[0] === "fr" ? defaultMessages.fr : defaultMessages.en;

const visibleSnapshot = Schema.Redacted(AgentWidgetSnapshotSchema, {
  disallowJsonEncode: true,
});
export const AgentWidgetMessage = UiSchema.TaggedEnum({
  Received: { snapshot: visibleSnapshot },
  Disconnected: {},
  OpenChanged: { open: Schema.Boolean },
  ToggleMaximize: {},
  DraftChanged: { value: AgentWidgetDraftSchema },
  ReferenceToggled: { key: Schema.String },
  Send: {},
  Approval: {
    approvalId: Schema.String,
    toolCallId: Schema.String,
    approved: Schema.Boolean,
  },
  Interrupt: {},
  Reset: {},
  RemoveContext: {},
  Delivered: { success: Schema.Boolean },
}).annotate({ identifier: "AgentWidgetMessage" });

export class DispatchIntent extends Command.Service<DispatchIntent>()(
  "agent/DispatchIntent",
  { args: { intent: AgentWidgetIntentSchema }, success: AgentWidgetMessage },
) {}

export const agentWidgetOptions = {
  name: "AgentWidget",
  props: AgentWidgetSharedPropsSchema,
  model: Schema.Struct({
    snapshot: Schema.NullOr(visibleSnapshot),
    draft: AgentWidgetDraftSchema,
    references: Schema.Array(Schema.String),
    sending: Schema.NullOr(
      Schema.Literals([
        "Submit",
        "DecideApproval",
        "Interrupt",
        "Reset",
        "RemoveContext",
      ]),
    ),
    open: Schema.Boolean,
    maximized: Schema.Boolean,
    deliveryFailed: Schema.Boolean,
    disconnected: Schema.Boolean,
  }).annotate({ identifier: "AgentWidgetModel" }),
  message: AgentWidgetMessage,
  restore: false,
} as const;

export type AgentWidgetModel = typeof agentWidgetOptions.model.Type;
type Message = typeof AgentWidgetMessage.Type;
type Update = Component.Update<
  AgentWidgetModel,
  Message,
  never,
  AgentWidgetSharedProps
>;
type Transition =
  | AgentWidgetModel
  | Component.Step<AgentWidgetModel, Message, never, DispatchIntent>;
const Definition = Component.define(agentWidgetOptions);

export const readAgentWidgetSnapshot = (model: AgentWidgetModel) =>
  model.snapshot && Redacted.value(model.snapshot);

export const canCompose = (model: AgentWidgetModel) => {
  const snapshot = readAgentWidgetSnapshot(model);
  return (
    !!snapshot &&
    !snapshot.pending &&
    !hasPendingApproval(snapshot.messages) &&
    !model.sending &&
    !model.disconnected
  );
};
export const canSend = (model: AgentWidgetModel) =>
  canCompose(model) &&
  Schema.is(AgentWidgetTextSchema)(agentDraftText(Redacted.value(model.draft)));

const clearComposer = { draft: Redacted.make(""), references: [] } as const;
const allowedKeys = (snapshot: AgentWidgetSnapshot) =>
  snapshot.availableReferences
    .filter(({ key }) => key !== snapshot.context?.key)
    .map(({ key }) => key);

const sendIntent = ($: Update, intent: AgentWidgetIntent) =>
  $.evolve({ sending: intent._tag, deliveryFailed: false }).run(
    DispatchIntent.make({ intent }),
  );

export const agentWidgetBehaviours: {
  init: () => AgentWidgetModel;
  subscriptions: () => ReadonlyArray<
    Subscription.Subscription<Message, ConversationHost>
  >;
  update: ($: Update, message: Message) => Transition;
} = {
  init: (): AgentWidgetModel => ({
    ...clearComposer,
    snapshot: null,
    sending: null,
    deliveryFailed: false,
    disconnected: false,
    open: false,
    maximized: false,
  }),
  subscriptions: () => [
    Subscription.make(
      "agent/conversation",
      Stream.unwrap(
        Effect.map(ConversationHost, (host) =>
          host.snapshots.pipe(
            Stream.map((snapshot) =>
              AgentWidgetMessage.Received({
                snapshot: Redacted.make(snapshot),
              }),
            ),
            Stream.concat(Stream.make(AgentWidgetMessage.Disconnected())),
          ),
        ),
      ),
    ),
  ],
  update: Definition.update({
    Received: ($, { snapshot }) => {
      const valid = new Set(allowedKeys(Redacted.value(snapshot)));
      return $.evolve({
        snapshot,
        references: $.model.references.filter((key) => valid.has(key)),
      });
    },
    Disconnected: ($) => $.evolve({ disconnected: true }),
    OpenChanged: ($, { open }) => $.evolve({ open }),
    ToggleMaximize: ($) => $.evolve({ maximized: !$.model.maximized }),
    DraftChanged: ($, { value }) =>
      canCompose($.model) ? $.evolve({ draft: value }) : $.model,
    ReferenceToggled: ($, { key }) => {
      const snapshot = readAgentWidgetSnapshot($.model);
      const { references } = $.model;
      if (
        !canCompose($.model) ||
        !snapshot ||
        !allowedKeys(snapshot).includes(key)
      )
        return $.model;
      if (references.includes(key))
        return $.evolve({
          references: references.filter((entry) => entry !== key),
        });
      return references.length < AGENT_REFERENCE_LIMIT
        ? $.evolve({ references: [...references, key] })
        : $.model;
    },
    Send: ($) =>
      canSend($.model)
        ? sendIntent($, {
            _tag: "Submit",
            text: Redacted.make(agentDraftText(Redacted.value($.model.draft))),
            referenceKeys: $.model.references,
          })
        : $.model,
    Approval: ($, { approved, approvalId, toolCallId }) => {
      const snapshot = readAgentWidgetSnapshot($.model);
      return !snapshot?.pending &&
        !$.model.sending &&
        !$.model.disconnected &&
        snapshot?.messages.some(({ tools }) =>
          tools.some(
            (tool) =>
              tool.status === "approval-required" &&
              tool.approvalId === approvalId &&
              tool.toolCallId === toolCallId,
          ),
        )
        ? sendIntent($, {
            _tag: "DecideApproval",
            approved,
            approvalId,
            toolCallId,
          })
        : $.model;
    },
    Interrupt: ($) =>
      !$.model.sending &&
      !$.model.disconnected &&
      readAgentWidgetSnapshot($.model)?.pending
        ? sendIntent($, { _tag: "Interrupt" })
        : $.model,
    Reset: ($) =>
      !$.model.sending && !$.model.disconnected && $.model.snapshot
        ? sendIntent($, { _tag: "Reset" })
        : $.model,
    RemoveContext: ($) => {
      const snapshot = readAgentWidgetSnapshot($.model);
      return snapshot?.context && !snapshot.contextLocked && canCompose($.model)
        ? sendIntent($, { _tag: "RemoveContext" })
        : $.model;
    },
    Delivered: ($, { success }) =>
      $.evolve({
        ...(success &&
        ($.model.sending === "Submit" || $.model.sending === "Reset")
          ? clearComposer
          : {}),
        sending: null,
        deliveryFailed: !success,
      }),
  }),
};
