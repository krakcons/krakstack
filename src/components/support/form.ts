import { Result, Schema, SchemaIssue } from "effect";
import {
  supportErrorDetailsLimit,
  type SupportFormState,
  type SupportRequest,
  SupportRequestSchema,
  SupportScreenshots,
} from "./schema";

const decodeScreenshots = Schema.decodeResult(SupportScreenshots);
const decodeRequest = Schema.decodeUnknownResult(SupportRequestSchema, {
  errors: "all",
});
const formatIssue = SchemaIssue.makeFormatterStandardSchemaV1();

export const emptySupportForm: SupportFormState = {
  attachments: [],
  invalidAttachments: false,
  status: "idle",
};

export const addSupportAttachments = (
  state: SupportFormState,
  files: readonly File[],
): SupportFormState => {
  if (state.status === "pending" || files.length === 0) return state;
  const result = decodeScreenshots([...state.attachments, ...files]);
  if (Result.isFailure(result)) return { ...state, invalidAttachments: true };
  return { ...state, attachments: result.success, invalidAttachments: false };
};

export const removeSupportAttachment = (
  state: SupportFormState,
  index: number,
): SupportFormState => {
  if (state.status === "pending") return state;
  return {
    ...state,
    attachments: state.attachments.filter((_, position) => position !== index),
    invalidAttachments: false,
  };
};

export const supportDiagnostics = (details: string | undefined) =>
  details?.trim().slice(0, supportErrorDetailsLimit);

type SubmissionFields = {
  readonly message: unknown;
  readonly replyEmail: unknown;
  readonly askForReplyEmail?: boolean | undefined;
  readonly errorDetails?: string | undefined;
  readonly includeErrorDetails: boolean;
};

type SupportSubmission = {
  readonly state: SupportFormState;
  readonly request?: SupportRequest;
};

type SupportDraft = {
  message: unknown;
  attachments: SupportFormState["attachments"];
  replyEmail?: unknown;
  errorDetails?: string;
};

export const beginSupportSubmission = (
  state: SupportFormState,
  fields: SubmissionFields,
): SupportSubmission => {
  if (state.status === "pending" || state.status === "success")
    return { state };

  const includeReplyEmail =
    fields.askForReplyEmail === true ||
    (fields.askForReplyEmail !== false && Boolean(fields.replyEmail));
  const details = fields.includeErrorDetails
    ? supportDiagnostics(fields.errorDetails)
    : undefined;
  const draft: SupportDraft = {
    message: fields.message,
    attachments: state.attachments,
  };
  if (includeReplyEmail) draft.replyEmail = fields.replyEmail;
  if (details) draft.errorDetails = details;
  const result = decodeRequest(draft);

  if (Result.isFailure(result)) {
    const issues = formatIssue(result.failure.issue).issues;
    const invalidFields = (["message", "replyEmail"] as const).filter((field) =>
      issues.some((issue) => issue.path?.[0] === field),
    );
    return { state: { ...state, status: "invalid", invalidFields } };
  }
  return {
    state: { ...state, status: "pending", invalidFields: undefined },
    request: result.success,
  };
};

export const finishSupportSubmission = (
  state: SupportFormState,
  accepted: boolean,
): SupportFormState => {
  if (state.status !== "pending") return state;
  return accepted
    ? { ...emptySupportForm, status: "success" }
    : { ...state, status: "failed" };
};
