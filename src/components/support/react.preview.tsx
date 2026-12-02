import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { getSupportPreviewProps } from "./index.preview";
import { SupportDialog } from "./react";

export const Preview = () => {
  const props = getSupportPreviewProps();
  const locale = getLocale();
  return (
    <>
      <p className="text-muted-foreground text-sm">
        {m.support_preview_local_only()}
      </p>
      <div className="grid min-h-24 place-items-center">
        <SupportDialog
          {...props}
          messages={{
            [locale]: {
              ...props.messages?.[locale],
              title: m.support_feedback(),
              success: m.support_preview_success(),
            },
          }}
        />
      </div>
    </>
  );
};
