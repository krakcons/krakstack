import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

export const initialDate = "2026-11-11";
export const datePreviewProps = () => ({
  label: m.date_picker_demo_label(),
  description: m.date_picker_demo_help(),
  min: "2026-01-01",
  max: "2027-12-31",
  locale: getLocale(),
});
