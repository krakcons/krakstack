import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  UnsavedChangesGuardHtmlPropsSchema,
  type UnsavedChangesGuardMessages,
  type UnsavedChangesGuardProps,
} from "./schema";

const labels = {
  en: {
    title: "Leave without saving?",
    description:
      "You have unsaved changes. Leaving this page will discard them.",
    stay: "Keep editing",
    leave: "Leave page",
  },
  fr: {
    title: "Quitter sans enregistrer ?",
    description:
      "Des modifications n’ont pas été enregistrées. Elles seront perdues si vous quittez cette page.",
    stay: "Continuer la modification",
    leave: "Quitter la page",
  },
};

export const unsavedChangesGuardMessages = (
  locale: string,
  messages?: UnsavedChangesGuardProps["messages"],
): UnsavedChangesGuardMessages => {
  const base = locale.split("-")[0] ?? locale;
  return {
    ...(base === "fr" ? labels.fr : labels.en),
    ...messages?.[base],
    ...messages?.[locale],
  };
};

export const shouldBlockNavigation = ({
  dirty,
  enabled = true,
}: Pick<UnsavedChangesGuardProps, "dirty" | "enabled">) => dirty && enabled;

export const shouldProtectBeforeUnload = (
  props: Pick<
    UnsavedChangesGuardProps,
    "dirty" | "enabled" | "protectBeforeUnload"
  >,
) => shouldBlockNavigation(props) && (props.protectBeforeUnload ?? true);

export const NavigationDecision = UiSchema.TaggedEnum({
  Proceed: { transitionId: Schema.String },
  Stay: { transitionId: Schema.String },
});

export const unsavedChangesGuardOptions = {
  name: "UnsavedChangesGuard",
  props: UnsavedChangesGuardHtmlPropsSchema,
  model: Schema.Null,
  message: NavigationDecision,
  events: NavigationDecision,
  restore: false,
} as const;

type Decision = typeof NavigationDecision.Type;
type Props = typeof UnsavedChangesGuardHtmlPropsSchema.Type;

const update: (
  context: Component.Update<null, Decision, Decision, Props>,
  message: Decision,
) => null | Component.Step<null, Decision, Decision> = Component.define(
  unsavedChangesGuardOptions,
).update({
  Proceed: ($, event) =>
    $.props.transitionId === event.transitionId ? $.emit(event) : $.model,
  Stay: ($, event) =>
    $.props.transitionId === event.transitionId ? $.emit(event) : $.model,
});

export const unsavedChangesGuardBehaviours = {
  init: () => null,
  update,
};
