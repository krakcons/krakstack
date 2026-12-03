import { Redacted, Schema } from "effect";
import { Html } from "effect/ui/html";
import {
  FilePicker,
  FilePickerEvents,
} from "@krak-stack/registry/file-picker/html";

export const DocumentPicker = Html.component({
  name: "DocumentPicker",
  model: Schema.NullOr(Schema.Redacted(Schema.File)).annotate({
    identifier: "DocumentPickerModel",
  }),
  message: FilePickerEvents,
  restore: false,
}).make({
  init: () => null,
  update: {
    Change: (_, { file }) => file,
    Clear: () => null,
    FilesChange: ($) => $.model,
    Blur: ($) => $.model,
  },
  view: (h, selected) =>
    FilePicker(h, {
      props: {
        id: h.id("document"),
        name: "document",
        title: "Document",
        accept: "application/pdf",
        file: selected ? Redacted.value(selected) : undefined,
        canClear: Boolean(selected),
      },
      onEmit: (event) => event,
    }),
});
