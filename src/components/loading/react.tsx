import { Loader2 } from "lucide-react";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { loadingClass, loadingIconClass } from "./classes";
import { loadingLabel } from "./index";
import type { LoadingProps } from "./schema";

export type { LoadingMessages, LoadingMessageTranslations } from "./index";
export type { LoadingProps } from "./schema";

export function Loading({
  className,
  label,
  locale: localeOverride,
  messages,
  variant = "inline",
}: LoadingProps) {
  const locale = useKrakstackLocale(localeOverride);
  return (
    <div role="status" className={loadingClass(variant, className)}>
      <Loader2 aria-hidden="true" className={loadingIconClass} />
      {label ?? loadingLabel(locale, messages)}
    </div>
  );
}
