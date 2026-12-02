"use client";

import { Button } from "@/components/ui/button";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";

export type CopyButtonMessages = {
  copy: string;
  copied: string;
  copyFailed: string;
};

export type CopyButtonMessageTranslations = Partial<
  Record<string, Partial<CopyButtonMessages>>
>;

const messages = {
  en: { copy: "Copy", copied: "Copied", copyFailed: "Copy failed" },
  fr: { copy: "Copier", copied: "Copié", copyFailed: "Échec de la copie" },
} as const satisfies Record<"en" | "fr", CopyButtonMessages>;

export const copyButtonMessages = (
  locale = "en",
  translations?: CopyButtonMessageTranslations,
): CopyButtonMessages => ({
  ...(locale.startsWith("fr") ? messages.fr : messages.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

type CopyButtonProps = Omit<
  ComponentProps<typeof Button>,
  "children" | "onClick"
> & {
  value: string;
  valueDescription?: string;
  copyVariant?: "default" | "sm" | "large";
  locale?: string;
  messages?: CopyButtonMessageTranslations;
  onCopied?: () => void;
  onCopyError?: (error: Error) => void;
  resetDelay?: number;
};

type CopyState = "idle" | "copied" | "failed";

export function CopyButton({
  value,
  valueDescription,
  copyVariant = "default",
  locale: localeOverride,
  messages,
  onCopied,
  onCopyError,
  resetDelay = 1500,
  disabled,
  size,
  "aria-label": ariaLabel,
  ...props
}: CopyButtonProps) {
  const locale = useKrakstackLocale(localeOverride);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const labels = copyButtonMessages(locale, messages);

  const accessibleLabel =
    ariaLabel ??
    (valueDescription ? `${labels.copy} ${valueDescription}` : labels.copy);
  const isLarge = copyVariant === "large";
  const defaultSize =
    copyVariant === "sm" ? "icon-xs" : isLarge ? "sm" : "icon-sm";

  useEffect(() => {
    return () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
    };
  }, []);

  const resetCopyState = () => {
    if (copyTimeout.current) clearTimeout(copyTimeout.current);
    copyTimeout.current = setTimeout(() => setCopyState("idle"), resetDelay);
  };

  const copy = () => {
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(value))
      .then(() => {
        setCopyState("copied");
        onCopied?.();
        resetCopyState();
      })
      .catch((cause: unknown) => {
        setCopyState("failed");
        onCopyError?.(
          cause instanceof Error
            ? cause
            : new Error(labels.copyFailed, { cause }),
        );
        resetCopyState();
      });
  };

  const status =
    copyState === "copied"
      ? valueDescription
        ? `${labels.copied}: ${valueDescription}`
        : labels.copied
      : copyState === "failed"
        ? valueDescription
          ? `${labels.copyFailed}: ${valueDescription}`
          : labels.copyFailed
        : "";

  return (
    <Button
      aria-label={accessibleLabel}
      disabled={disabled}
      onClick={copy}
      size={size ?? defaultSize}
      {...props}
    >
      <span aria-live="polite" className="sr-only" role="status">
        {status}
      </span>
      {copyState === "copied" ? <Check aria-hidden="true" /> : null}
      {copyState === "failed" ? <TriangleAlert aria-hidden="true" /> : null}
      {copyState === "idle" ? <Copy aria-hidden="true" /> : null}
      {isLarge ? <span>{labels.copy}</span> : null}
    </Button>
  );
}
