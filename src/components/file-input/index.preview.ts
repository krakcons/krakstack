import { m } from "@/paraglide/messages";

export const filePickerExamples = () =>
  [
    {
      key: "document",
      title: m.file_picker_preview_document_title(),
      description: m.file_picker_preview_document_description(),
      props: {
        accept: ".pdf,.txt",
        name: "document",
        id: "file-picker-document",
      },
    },
    {
      key: "image",
      title: m.file_picker_preview_image_title(),
      description: m.file_picker_preview_image_description(),
      props: {
        accept: "image/*",
        name: "image",
        id: "file-picker-image",
        image: {
          alt: m.file_picker_preview_selected_image_alt(),
          height: 180,
          width: 320,
        },
      },
    },
    {
      key: "multiple",
      title: m.file_picker_preview_multiple_title(),
      description: m.file_picker_preview_multiple_description(),
      props: {
        accept: ".pdf,.txt,.doc,.docx",
        name: "files",
        id: "file-picker-multiple",
        multiple: true,
      },
    },
  ] as const;
