import { m } from "@/paraglide/messages";
import type { ToastPosition } from "./schema";

export const toastExamples = () => [
  {
    type: "success",
    label: m.toast_demo_success(),
    title: m.toast_demo_saved(),
  },
  {
    type: "info",
    label: m.toast_demo_info(),
    title: m.toast_demo_info_title(),
  },
  {
    type: "warning",
    label: m.toast_demo_warning(),
    title: m.toast_demo_warning_title(),
  },
  {
    type: "error",
    label: m.toast_demo_error(),
    title: m.toast_demo_error_title(),
  },
];
export const toastExamplePositions = (): readonly {
  value: ToastPosition;
  label: string;
}[] => [
  { value: "top-left", label: m.toast_demo_top_left() },
  { value: "top-center", label: m.toast_demo_top_center() },
  { value: "top-right", label: m.toast_demo_top_right() },
  { value: "bottom-left", label: m.toast_demo_bottom_left() },
  { value: "bottom-center", label: m.toast_demo_bottom_center() },
  { value: "bottom-right", label: m.toast_demo_bottom_right() },
];
