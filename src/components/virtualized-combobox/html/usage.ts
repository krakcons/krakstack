import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { VirtualizedCombobox } from "@krak-stack/registry/virtualized-combobox/html";

const cities = [
  { value: "ottawa", label: "Ottawa" },
  { value: "toronto", label: "Toronto" },
];

const Message = UiSchema.TaggedEnum({
  Selected: { id: Schema.NullOr(Schema.String) },
}).annotate({ identifier: "CityPickerMessage" });

export const CityPicker = Html.component({
  name: "CityPicker",
  model: Schema.NullOr(Schema.String),
  message: Message,
}).make({
  init: () => null,
  update: { Selected: (_, { id }) => id },
  view: (h, id) =>
    VirtualizedCombobox(h, {
      props: {
        ariaLabel: "Select a city",
        placeholder: "Select a city",
        emptyLabel: "No cities found.",
        items: cities,
        value: cities.find(({ value }) => value === id) ?? null,
      },
      onEmit: {
        ValueChanged: ({ value }) =>
          Message.Selected({
            id: Schema.is(Schema.String)(value) ? value : null,
          }),
        OpenChanged: () => undefined,
        SearchChanged: () => undefined,
      },
    }),
});
