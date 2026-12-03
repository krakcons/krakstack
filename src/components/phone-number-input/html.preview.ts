import { Redacted, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { PhoneNumberInput } from "./html";
import { initialPhone } from "./index.preview";
import { PhoneCountrySchema } from "./schema";
const Model = Schema.Struct({
  value: Schema.Redacted(Schema.String),
  country: PhoneCountrySchema,
});
const Message = UiSchema.TaggedEnum({ Changed: Model.fields });
export const Preview = Html.component({
  name: "PhoneNumberInputPreview",
  model: Model,
  message: Message,
  restore: false,
}).make({
  init: () => ({
    value: Redacted.make(initialPhone.value),
    country: initialPhone.country,
  }),
  update: (_$, { value, country }) => ({ value, country }),
  view: (h, model) =>
    PhoneNumberInput(h, {
      props: {
        value: Redacted.value(model.value),
        country: model.country,
        locale: getLocale(),
      },
      onEmit: ({ value, country }) => Message.Changed({ value, country }),
    }),
});
