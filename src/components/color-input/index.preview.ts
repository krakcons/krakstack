import * as m from "@/paraglide/messages";

export const initialPreviewColor = "#2563EB";
export const colorPreviewProps = () => ({
  title: m.color_picker_preview_title(),
  description: m.color_picker_preview_description(),
  className: "max-w-64",
});
