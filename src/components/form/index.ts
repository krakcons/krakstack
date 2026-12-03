import { Effect, Equal, Layer, Redacted, Schema } from "effect";
import type { StandardSchemaV1 } from "effect/StandardSchema";
import { Command, Component, UiSchema, View } from "effect/ui";
import {
  FormIssueSchema,
  FormPropsSchema,
  FormValueSchema,
  FormValuesSchema,
  type FormIssue,
  type FormProps,
  type FormValues,
} from "./schema";

export const defaultMessages = {
  en: {
    submit: "Submit",
    pending: "Submitting…",
    success: "Saved.",
    failed: "Your changes could not be saved. Please try again.",
    invalid: "Check the information you entered.",
    add: "Add",
    remove: "Delete",
    key: "Key",
    value: "Value",
    optional: "optional",
    select: "Select an option",
    reset: "Reset",
    revert: "Revert to default",
  },
  fr: {
    submit: "Soumettre",
    pending: "Envoi en cours…",
    success: "Enregistré.",
    failed:
      "Vos modifications n’ont pas pu être enregistrées. Veuillez réessayer.",
    invalid: "Vérifiez les informations saisies.",
    add: "Ajouter",
    remove: "Supprimer",
    key: "Clé",
    value: "Valeur",
    optional: "facultatif",
    select: "Choisir une option",
    reset: "Réinitialiser",
    revert: "Revenir aux paramètres par défaut",
  },
};

export const resolveFormMessages = (
  locale = "en",
  messages?: FormProps["messages"],
) => {
  const language = locale.split("-")[0] ?? locale;
  return {
    ...(language === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[language],
    ...messages?.[locale],
  };
};

export const FormMessage = UiSchema.TaggedEnum({
  Edited: { name: Schema.String, value: Schema.Redacted(FormValueSchema) },
  Searched: { name: Schema.String, value: Schema.Redacted(Schema.String) },
  SelectOpened: { name: Schema.String },
  SelectClosed: { name: Schema.String },
  Submitted: {},
  Reset: {},
  Saved: {},
  Invalid: { issues: Schema.Redacted(Schema.Array(FormIssueSchema)) },
  Failed: { message: Schema.Redacted(Schema.UndefinedOr(Schema.String)) },
}).annotate({ identifier: "HtmlFormMessage" });

export const FormEvent = UiSchema.TaggedEnum({
  DirtyChanged: { dirty: Schema.Boolean },
  Saved: {},
}).annotate({ identifier: "HtmlFormEvent" });

export type FormHandler<A, E, R> = (value: A) => Effect.Effect<void, E, R>;

export class SubmitForm extends Command.Service<SubmitForm>()(
  "krakstack/form/Submit",
  {
    args: {
      values: Schema.Redacted(FormValuesSchema),
      names: Schema.Array(Schema.String),
    },
    success: FormMessage,
  },
) {
  /** Only return display-safe strings from formatError. Defects use the generic message. */
  static layerFromSchema = <A, E, R>(
    schema: StandardSchemaV1<unknown, A>,
    submit: FormHandler<A, E, R>,
    formatError?: (error: E) => string | undefined,
  ): Layer.Layer<SubmitForm, never, R> =>
    SubmitForm.toLayer(
      Effect.map(
        Effect.context<R>(),
        (context) =>
          ({ values, names }) =>
            Effect.gen(function* () {
              const result = yield* Effect.tryPromise({
                try: async () =>
                  schema["~standard"].validate(Redacted.value(values)),
                catch: () => undefined,
              });
              if (result.issues) {
                const issues = result.issues.map(
                  ({ path, message }): FormIssue => {
                    const segment = path?.[0];
                    const name =
                      typeof segment === "object" ? segment.key : segment;
                    return typeof name === "string" && names.includes(name)
                      ? { field: name, message }
                      : { message };
                  },
                );
                return FormMessage.Invalid({ issues: Redacted.make(issues) });
              }
              return yield* submit(result.value).pipe(
                Effect.match({
                  onSuccess: () => FormMessage.Saved(),
                  onFailure: (error) =>
                    FormMessage.Failed({
                      message: Redacted.make(formatError?.(error)),
                    }),
                }),
              );
            }).pipe(
              Effect.provideContext(context),
              Effect.catchCause(() =>
                Effect.succeed(
                  FormMessage.Failed({ message: Redacted.make(undefined) }),
                ),
              ),
            ),
      ),
    );
}

export const formOptions = {
  name: "Form",
  props: FormPropsSchema,
  model: Schema.Struct({
    values: Schema.Redacted(FormValuesSchema),
    saved: Schema.Redacted(FormValuesSchema),
    search: Schema.Redacted(Schema.Record(Schema.String, Schema.String)),
    openSelect: Schema.NullOr(Schema.String),
    status: Schema.Literals(["idle", "pending", "invalid", "failed", "saved"]),
    issues: Schema.Redacted(Schema.Array(FormIssueSchema)),
    failure: Schema.Redacted(Schema.UndefinedOr(Schema.String)),
  }).annotate({ identifier: "HtmlFormModel" }),
  message: FormMessage,
  events: FormEvent,
  restore: false,
} as const;
export type FormModelState = typeof formOptions.model.Type;
type Model = FormModelState;

const FormDefinition = Component.define(formOptions);

// File identity matters even if the name, size, and lastModified are equal.
const equalValue = (left: unknown, right: unknown): boolean =>
  left instanceof File || right instanceof File
    ? left === right
    : Equal.equals(left, right);

const ownValue = (values: FormValues, key: string) =>
  Object.hasOwn(values, key) ? values[key] : undefined;

export const isFormDirty = (model: Model) => {
  const values = Redacted.value(model.values);
  const saved = Redacted.value(model.saved);
  const keys = new Set([...Object.keys(values), ...Object.keys(saved)]);
  return [...keys].some(
    (key) => !equalValue(ownValue(values, key), ownValue(saved, key)),
  );
};

const ownField = (props: FormProps, name: string) =>
  props.groups
    .flatMap((group) => group.fields)
    .find((field) => field.name === name);

type Message = typeof FormMessage.Type;
type Event = typeof FormEvent.Type;
const edit = (
  $: Component.Update<Model, Message, Event, FormProps>,
  name: string,
  next: typeof FormValueSchema.Type,
) => {
  const field = ownField($.props, name);
  if (
    $.props.disabled ||
    $.model.status === "pending" ||
    !field ||
    field.disabled
  )
    return $.model;
  const previous = Redacted.value($.model.values);
  if (equalValue(ownValue(previous, name), next)) return $.model;
  if (next instanceof File) Equal.byReferenceUnsafe(next);
  const values = Redacted.make({ ...previous, [name]: next });
  const issueList = Redacted.value($.model.issues).filter(
    (issue) => issue.field !== name && issue.field !== undefined,
  );
  const step = $.evolve({
    values,
    status: issueList.length ? "invalid" : "idle",
    issues: Redacted.make(issueList),
    failure: Redacted.make(undefined),
  });
  const dirty = isFormDirty({ ...$.model, values });
  return dirty === isFormDirty($.model)
    ? step
    : step.emit(FormEvent.DirtyChanged({ dirty }));
};

export type FormUpdate = (
  context: Component.Update<Model, Message, Event, FormProps>,
  message: Message,
) => Model | Component.Step<Model, Message, Event, SubmitForm>;

const update: FormUpdate = FormDefinition.update({
  Edited: ($, { name, value }) => edit($, name, Redacted.value(value)),
  Searched: ($, { name, value }) => {
    const field = ownField($.props, name);
    return $.props.disabled ||
      $.model.status === "pending" ||
      !field ||
      field.disabled ||
      (field.kind !== "select" && field.kind !== "multiSelect")
      ? $.model
      : $.evolve({
          search: Redacted.make({
            ...Redacted.value($.model.search),
            [name]: Redacted.value(value),
          }),
        });
  },
  SelectOpened: ($, { name }) => $.evolve({ openSelect: name }),
  SelectClosed: ($, { name }) =>
    $.model.openSelect === name ? $.evolve({ openSelect: null }) : $.model,
  Submitted: ($) => {
    if (
      $.props.disabled ||
      $.model.status === "pending" ||
      ($.props.dirtyOnly && !isFormDirty($.model))
    )
      return $.model;
    return $.evolve({
      status: "pending",
      openSelect: null,
      issues: Redacted.make([]),
      failure: Redacted.make(undefined),
    }).run(
      SubmitForm.make({
        values: $.model.values,
        names: $.props.groups.flatMap(({ fields }) =>
          fields.map(({ name }) => name),
        ),
      }),
    );
  },
  Reset: ($) => {
    if ($.props.disabled || $.model.status === "pending") return $.model;
    const step = $.evolve({
      values: $.model.saved,
      status: "idle",
      openSelect: null,
      search: Redacted.make({}),
      issues: Redacted.make([]),
      failure: Redacted.make(undefined),
    });
    return isFormDirty($.model)
      ? step.emit(FormEvent.DirtyChanged({ dirty: false }))
      : step;
  },
  Saved: ($) => {
    if ($.model.status !== "pending") return $.model;
    const step = $.evolve({ saved: $.model.values, status: "saved" });
    return (
      isFormDirty($.model)
        ? step.emit(FormEvent.DirtyChanged({ dirty: false }))
        : step
    ).emit(FormEvent.Saved());
  },
  Invalid: ($, { issues }) =>
    $.model.status === "pending"
      ? $.evolve({ status: "invalid", issues })
      : $.model,
  Failed: ($, { message }) =>
    $.model.status === "pending"
      ? $.evolve({ status: "failed", failure: message })
      : $.model,
});

export const formBehaviours: {
  readonly init: (context: { readonly props: FormProps }) => Model;
  readonly update: FormUpdate;
} = {
  init: ({ props }) => {
    const values = props.defaultValues ?? Redacted.make<FormValues>({});
    for (const value of Object.values(Redacted.value(values))) {
      if (value instanceof File) Equal.byReferenceUnsafe(value);
    }
    return {
      values,
      saved: values,
      status: "idle",
      openSelect: null,
      search: Redacted.make({}),
      issues: Redacted.make([]),
      failure: Redacted.make(undefined),
    };
  },
  update,
};

export const FormModel = FormDefinition.make({
  ...formBehaviours,
  view: () => View.text(""),
});
