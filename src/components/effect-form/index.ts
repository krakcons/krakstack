import { Schema } from "effect";
import {
  SubmitForm,
  formBehaviours,
  formOptions,
  isFormDirty,
  type FormHandler,
  type FormUpdate,
} from "../form/index";

export const effectFormOptions = {
  ...formOptions,
  name: "EffectForm",
} as const;

const update: FormUpdate = (context, message) =>
  message._tag === "Submitted" &&
  context.props.dirtyOnly !== false &&
  !isFormDirty(context.model)
    ? context.model
    : formBehaviours.update(context, message);

export const effectFormBehaviours: typeof formBehaviours = {
  ...formBehaviours,
  update,
};

/** Validate and decode an Effect schema before calling the host save effect. */
export const layerFromEffectSchema = <
  S extends Schema.ConstraintDecoder<unknown>,
  E,
  R,
>(
  schema: S,
  save: FormHandler<S["Type"], E, R>,
  formatError?: (error: E) => string | undefined,
) =>
  SubmitForm.layerFromSchema(
    Schema.toStandardSchemaV1(schema),
    save,
    formatError,
  );
