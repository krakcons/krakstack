import { Mail } from "lucide-react";
import { m } from "@/paraglide/messages";
import { copyValuePreviewExamples } from "./index.preview";
import { CopyValue } from "./react";

export const Preview = () => (
  <div className="mx-auto grid max-w-md gap-6">
    {copyValuePreviewExamples().map(({ key, icon, props }) => (
      <CopyValue
        key={key}
        {...props}
        icon={icon === "mail" ? Mail : undefined}
      />
    ))}
    <p className="text-muted-foreground text-sm">
      {m.new_components_secret_help()}
    </p>
  </div>
);
