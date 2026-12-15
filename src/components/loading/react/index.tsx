import { Loader2 } from "lucide-react";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { resolveLoadingClasses } from "../classes";
import { loadingLabel } from "../index";
import type { LoadingProps } from "../schema";

export type { LoadingMessages, LoadingMessageTranslations } from "../index";
export type { LoadingProps } from "../schema";

export function Loading({
  className,
  classes,
  label,
  locale: localeOverride,
  messages,
  variant = "inline",
}: LoadingProps) {
  const locale = useKrakstackLocale(localeOverride);
  const slots = resolveLoadingClasses({ classes, variant, className });
  return (
    <div role="status" className={slots.root}>
      <Loader2 aria-hidden="true" className={slots.icon} />
      {label ?? loadingLabel(locale, messages)}
    </div>
  );
}
