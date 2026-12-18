import { Schema } from "effect";
import { MarkdownDocument } from "@/components/markdown/schema";
import {
  AGENT_REFERENCE_LIMIT,
  AgentMarkdownCodeBlock,
  AgentToolMetadata,
} from "@/services/agent/schema";

export const AgentWidgetSharedPropsSchema = Schema.Struct({
  locale: Schema.optional(Schema.String),
}).annotate({ identifier: "AgentWidgetSharedProps" });
export type AgentWidgetSharedProps = typeof AgentWidgetSharedPropsSchema.Type;

export const AgentWidgetSnapshotSchema = Schema.Struct({
  context: Schema.optional(
    Schema.Struct({ key: Schema.String, label: Schema.String }),
  ),
  availableReferences: Schema.Array(
    Schema.Struct({ key: Schema.String, label: Schema.String }),
  ),
  contextLocked: Schema.Boolean,
  pending: Schema.Boolean,
  error: Schema.optional(
    Schema.Literals(["invalid-request", "stream-failed", "unavailable"]),
  ),
  messages: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      role: Schema.Literals(["user", "assistant"]),
      text: Schema.String,
      markdown: Schema.optional(
        Schema.Struct({
          html: Schema.String,
          document: Schema.optionalKey(MarkdownDocument),
          codeBlocks: Schema.Array(AgentMarkdownCodeBlock),
        }),
      ),
      tools: Schema.Array(
        Schema.Struct({
          type: Schema.Literal("tool-call"),
          toolCallId: Schema.String,
          messageId: Schema.String,
          name: Schema.String,
          input: Schema.Unknown,
          metadata: AgentToolMetadata,
          approvalId: Schema.optional(Schema.String),
          status: Schema.Literals([
            "running",
            "approval-required",
            "approved",
            "denied",
            "completed",
            "failed",
          ]),
        }),
      ),
    }),
  ),
}).annotate({ identifier: "AgentWidgetSnapshot" });

export const AgentWidgetDraftSchema = Schema.Redacted(Schema.String, {
  disallowJsonEncode: true,
});
export const AgentWidgetTextSchema = Schema.String.check(
  Schema.isBetweenLength(1, 4_000),
).annotate({ identifier: "AgentWidgetText" });

// Only opaque handles cross the UI boundary. The host resolves them anew on submit.
export const AgentWidgetIntentSchema = Schema.Union([
  Schema.TaggedStruct("Submit", {
    text: Schema.Redacted(AgentWidgetTextSchema, { disallowJsonEncode: true }),
    referenceKeys: Schema.Array(Schema.String).check(
      Schema.isMaxLength(AGENT_REFERENCE_LIMIT),
    ),
  }),
  Schema.TaggedStruct("DecideApproval", {
    approvalId: Schema.String,
    toolCallId: Schema.String,
    approved: Schema.Boolean,
  }),
  Schema.TaggedStruct("Interrupt", {}),
  Schema.TaggedStruct("Reset", {}),
  Schema.TaggedStruct("RemoveContext", {}),
]).annotate({ identifier: "AgentWidgetIntent" });
export type AgentWidgetIntent = typeof AgentWidgetIntentSchema.Type;
