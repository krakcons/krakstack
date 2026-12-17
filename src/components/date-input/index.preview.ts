import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

export const datePreviewProps = () => ({
  label: m.date_picker_demo_label(),
  description: m.date_picker_demo_help(),
  locale: getLocale(),
});
