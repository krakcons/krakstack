import { Result, Schema } from "effect";
import {
  supportErrorDetailsLimit,
  type SupportFormState,
  type SupportRequest,
  SupportRequestSchema,
  SupportScreenshots,
} from "./schema";

const decodeScreenshots = Schema.decodeResult(SupportScreenshots);
const decodeRequest = Schema.decodeUnknownResult(SupportRequestSchema);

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

export const beginSupportSubmission = (
  state: SupportFormState,
  fields: SubmissionFields,
): { readonly state: SupportFormState; readonly request?: SupportRequest } => {
  if (state.status === "pending" || state.status === "success")
    return { state };

  const includeReplyEmail =
    fields.askForReplyEmail === true ||
    (fields.askForReplyEmail !== false && Boolean(fields.replyEmail));
  const details = fields.includeErrorDetails
    ? supportDiagnostics(fields.errorDetails)
    : undefined;
  const result = decodeRequest({
    message: fields.message,
    attachments: state.attachments,
    ...(includeReplyEmail ? { replyEmail: fields.replyEmail } : {}),
    ...(details ? { errorDetails: details } : {}),
  });

  if (Result.isFailure(result))
    return { state: { ...state, status: "invalid" } };
  return { state: { ...state, status: "pending" }, request: result.success };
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
