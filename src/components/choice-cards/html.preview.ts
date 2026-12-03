import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Mail, MessageSquare } from "lucide";
import { m } from "@/paraglide/messages";
import { ChoiceCards } from "./html";
import { channelOptions, initialChannel } from "./index.preview";
const Message = UiSchema.TaggedEnum({
  Single: { value: Schema.String },
  Multiple: { value: Schema.Array(Schema.String) },
});
export const Preview = Html.component({
  name: "ChoiceCardsPreview",
  model: Schema.Struct({
    single: Schema.String,
    multiple: Schema.Array(Schema.String),
  }),
  message: Message,
}).make({
  init: () => ({ single: initialChannel, multiple: [initialChannel] }),
  update: ($, event) =>
    event._tag === "Single"
      ? $.evolve({ single: event.value })
      : $.evolve({ multiple: event.value }),
  view: (h, model) => {
    const options = channelOptions().map((option) => ({
      ...option,
      icon: option.icon === "mail" ? Mail : MessageSquare,
    }));
    return h.div.class("grid gap-8").children(
      ChoiceCards(h, {
        key: "single",
        props: {
          mode: "single",
          name: "primary-channel",
          label: m.new_components_primary_channel(),
          options,
          value: model.single,
        },
        onEmit: (event) =>
          event._tag === "SingleChanged"
            ? Message.Single({ value: event.value })
            : undefined,
      }),
      ChoiceCards(h, {
        key: "multiple",
        props: {
          mode: "multiple",
          name: "channels",
          label: m.new_components_channels(),
          options,
          value: model.multiple,
        },
        onEmit: (event) =>
          event._tag === "MultipleChanged"
            ? Message.Multiple({ value: event.value })
            : undefined,
      }),
    );
  },
});
