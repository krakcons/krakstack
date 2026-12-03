import { m } from "@/paraglide/messages";

export const customOptions = () => [
  { value: "woman", label: m.custom_select_demo_woman() },
  { value: "man", label: m.custom_select_demo_man() },
  { value: "non-binary", label: m.custom_select_demo_nonbinary() },
  {
    value: "self-described",
    label: m.custom_select_demo_other(),
    input: { label: m.custom_select_demo_custom_label(), maxLength: 80 },
  },
  { value: "undisclosed", label: m.custom_select_demo_undisclosed() },
];
