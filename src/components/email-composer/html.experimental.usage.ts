import { Html } from "effect/ui/html";
import {
  EmailComposer,
  EmailComposerEvents,
  EmailComposerPropsSchema,
} from "./html.experimental";

export const WelcomeEmail = Html.component({
  name: "WelcomeEmail",
  model: EmailComposerPropsSchema.fields.value,
  message: EmailComposerEvents,
}).make({
  init: () => ({ type: "doc", content: [{ type: "paragraph" }] }),
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) =>
    EmailComposer(h, {
      props: {
        value,
        label: "Email body",
        variables: [
          {
            key: "firstName",
            label: "First name",
            type: "text",
            sample: "Alex",
          },
        ],
      },
      onEmit: { Changed: EmailComposerEvents.Changed },
    }),
});
