import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

export const initialTime = "09:30";
export const timePreviewProps = () => ({
  label: m.time_picker_demo_label(),
  description: m.time_picker_demo_help(),
  min: "09:00",
  max: "17:30",
  locale: getLocale(),
});
