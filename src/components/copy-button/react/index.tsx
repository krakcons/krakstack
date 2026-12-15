"use client";

import { Button } from "@/components/ui/button";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Redacted } from "effect";
import { Component } from "effect/ui";
import type { ComponentProps } from "react";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  CopyButtonMessage,
  copyButtonBehaviours,
  copyButtonLabel,
  copyButtonMessages,
  copyButtonOptions,
  copyButtonStatus,
  WriteClipboard,
} from "../index";
import type { CopyButtonSharedProps } from "../schema";

export { copyButtonMessages } from "../index";
export type {
  CopyButtonMessages,
  CopyButtonMessageTranslations,
} from "../index";

type CopyButtonProps = Omit<
  ComponentProps<typeof Button>,
  keyof CopyButtonSharedProps | "children" | "onClick"
> &
  Omit<CopyButtonSharedProps, "value" | "variant"> & {
    value: string;
    variant?: CopyButtonSharedProps["variant"] | null;
    onCopied?: () => void;
    onCopyError?: (error: Error) => void;
  };

const CopyButtonModel = React.component(copyButtonOptions)
  .make(copyButtonBehaviours)
  .pipe(Component.provide(WriteClipboard.browser));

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
  const labels = copyButtonMessages(locale, messages);
  const {
    model: { status },
    send,
  } = React.useView(
    CopyButtonModel,
    { value: Redacted.make(value), disabled: disabled ?? false, resetDelay },
    {
      onEmit: (event) => {
        if (event._tag === "Copied") {
          onCopied?.();
        } else {
          const cause = event.cause && Redacted.value(event.cause);
          onCopyError?.(
            cause instanceof Error
              ? cause
              : new Error(labels.copyFailed, { cause }),
          );
        }
      },
    },
  );
  const accessibleLabel =
    ariaLabel ?? copyButtonLabel(labels.copy, valueDescription);
  const isLarge = copyVariant === "large";
  const defaultSize =
    copyVariant === "sm" ? "icon-xs" : isLarge ? "sm" : "icon-sm";

  return (
    <Button
      aria-label={accessibleLabel}
      disabled={disabled}
      onClick={() => send(CopyButtonMessage.Pressed())}
      size={size ?? defaultSize}
      {...props}
    >
      <span aria-live="polite" className="sr-only" role="status">
        {copyButtonStatus(status, labels, valueDescription)}
      </span>
      {status === "copied" ? <Check aria-hidden="true" /> : null}
      {status === "failed" ? <TriangleAlert aria-hidden="true" /> : null}
      {status === "idle" ? <Copy aria-hidden="true" /> : null}
      {isLarge ? <span>{labels.copy}</span> : null}
    </Button>
  );
}
