import { Redacted, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { FilePicker } from "./html";
import { filePickerExamples } from "./index.preview";
import { FilePickerFilesSchema } from "./schema";

const Message = UiSchema.TaggedEnum({
  Picked: { key: Schema.String, files: FilePickerFilesSchema },
}).annotate({ identifier: "FilePickerPreviewMessage" });

export const Preview = Html.component({
  name: "FilePickerPreview",
  model: Schema.Record(Schema.String, FilePickerFilesSchema).annotate({
    identifier: "FilePickerPreviewModel",
  }),
  message: Message,
  restore: false,
}).make({
  init: () => ({}),
  update: { Picked: ($, { key, files }) => ({ ...$.model, [key]: files }) },
  view: (h, model) =>
    h.div.class("grid gap-6 lg:grid-cols-2").children(
      filePickerExamples().map(({ key, title, description, props }) => {
        const files = model[key] ? Redacted.value(model[key]) : [];
        const multiple = key === "multiple";
        const file = multiple ? undefined : files[0];
        return h.section
          .key(key)
          .class(
            `bg-card grid gap-4 rounded-lg border p-4 ${multiple ? "lg:col-span-2" : ""}`,
          )
          .children(
            h.div.children(
              h.h2.class("font-medium").children(title),
              h.p.class("text-muted-foreground text-sm").children(description),
            ),
            FilePicker(h, {
              key,
              props: {
                ...props,
                title: file?.name ?? title,
                canClear: files.length > 0,
                file,
                files: multiple ? files : undefined,
                locale: getLocale(),
              },
              onEmit: {
                Change: ({ file }) =>
                  Message.Picked({
                    key,
                    files: Redacted.make([Redacted.value(file)]),
                  }),
                FilesChange: ({ files }) => Message.Picked({ key, files }),
                Clear: () => Message.Picked({ key, files: Redacted.make([]) }),
                Blur: () => undefined,
              },
            }),
          );
      }),
    ),
});
