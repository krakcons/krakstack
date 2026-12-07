import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  UploadAttachmentPropsSchema,
  type UploadAttachmentSharedProps,
  type UploadAttachmentState,
} from "./schema";

const defaultMessages = {
  en: {
    idle: "Ready to upload",
    uploading: "Uploading",
    scanning: "Verifying file",
    "scanning-malware": "Checking for malware",
    processing: "Processing",
    done: "Upload complete",
    cancelled: "Upload cancelled",
    cancel: "Cancel upload",
    retry: "Retry upload",
    remove: "Remove attachment",
  },
  fr: {
    idle: "Prêt à téléverser",
    uploading: "Téléversement",
    scanning: "Vérification du fichier",
    "scanning-malware": "Analyse antivirus",
    processing: "Traitement",
    done: "Téléversement terminé",
    cancelled: "Téléversement annulé",
    cancel: "Annuler le téléversement",
    retry: "Réessayer le téléversement",
    remove: "Retirer la pièce jointe",
  },
};

export const getUploadAttachmentPresentation = (
  state: UploadAttachmentState,
  locale = "en",
  messages?: UploadAttachmentSharedProps["messages"],
) => {
  const copy = {
    ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[locale.split("-")[0] ?? locale],
    ...messages?.[locale],
  };
  return {
    copy,
    busy:
      state.status === "uploading" ||
      state.status === "scanning" ||
      state.status === "scanning-malware" ||
      state.status === "processing",
    retry: state.status === "error" || state.status === "cancelled",
    progress:
      state.status === "uploading" &&
      state.progress !== undefined &&
      Number.isFinite(state.progress)
        ? Math.min(100, Math.max(0, state.progress))
        : undefined,
    status: state.status === "error" ? state.message : copy[state.status],
  };
};

export const UploadAttachmentAction = UiSchema.TaggedEnum({
  Cancel: {},
  Retry: {},
  Remove: {},
}).annotate({ identifier: "UploadAttachmentAction" });

export const uploadAttachmentOptions = {
  name: "UploadAttachment",
  props: UploadAttachmentPropsSchema,
  model: Schema.Null,
  message: UploadAttachmentAction,
  events: UploadAttachmentAction,
  restore: false,
} as const;

type Action = typeof UploadAttachmentAction.Type;
const update = (
  $: Component.Update<null, Action, Action, UploadAttachmentSharedProps>,
  action: Action,
): null | Component.Step<null, Action, Action> => {
  const { busy, retry } = getUploadAttachmentPresentation($.props.state);
  const available =
    action._tag === "Cancel" ? busy : action._tag === "Retry" ? retry : !busy;
  return !$.props.disabled && available ? $.set(null).emit(action) : null;
};

export const uploadAttachmentBehaviours: {
  init: () => null;
  update: (
    context: Component.Update<
      null,
      Action,
      Action,
      UploadAttachmentSharedProps
    >,
    action: Action,
  ) => null | Component.Step<null, Action, Action>;
} = {
  init: () => null,
  update: Component.define(uploadAttachmentOptions).update({
    Cancel: update,
    Retry: update,
    Remove: update,
  }),
};
