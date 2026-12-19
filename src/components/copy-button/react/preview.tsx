import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { CopyButton } from "./.";
import {
  copyButtonPreviewAppearance,
  copyButtonPreviewVariants,
} from "../index.preview";

const command =
  "bunx shadcn@latest add https://krakstack.net/r/copy-button-react.json";

export const Preview = () => {
  const locale = getLocale();
  const valueDescription = m.copy_button_preview_install_command();
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {copyButtonPreviewVariants().map(({ copyVariant, label }) => (
        <div key={copyVariant} className="grid justify-items-start gap-2">
          <p className="text-muted-foreground text-sm font-medium">{label}</p>
          <CopyButton
            value={command}
            valueDescription={valueDescription}
            copyVariant={copyVariant}
            locale={locale}
            {...copyButtonPreviewAppearance}
          />
        </div>
      ))}
    </div>
  );
};
