import { m } from "@/paraglide/messages";

export const copyButtonPreviewAppearance = { variant: "secondary" } as const;

export const copyButtonPreviewVariants = () =>
  [
    { copyVariant: "default", label: m.copy_button_preview_default() },
    { copyVariant: "sm", label: m.copy_button_preview_small() },
    { copyVariant: "large", label: m.copy_button_preview_large() },
  ] as const;
