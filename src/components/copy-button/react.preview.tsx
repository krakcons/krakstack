import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { CopyButton } from "./react";

const command =
  "bunx shadcn@latest add https://krakstack.net/r/copy-button.json";

export const Preview = () => {
  const locale = getLocale();
  const valueDescription = m.copy_button_preview_install_command();
  const variants = [
    { copyVariant: "default", label: m.copy_button_preview_default() },
    { copyVariant: "sm", label: m.copy_button_preview_small() },
    { copyVariant: "large", label: m.copy_button_preview_large() },
  ] as const;

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {variants.map(({ copyVariant, label }) => (
        <div key={copyVariant} className="grid justify-items-start gap-2">
          <p className="text-muted-foreground text-sm font-medium">{label}</p>
          <CopyButton
            value={command}
            valueDescription={valueDescription}
            copyVariant={copyVariant}
            locale={locale}
            variant="secondary"
          />
        </div>
      ))}
    </div>
  );
};
