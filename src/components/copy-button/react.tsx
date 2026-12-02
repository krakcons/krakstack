"use client";

import { Button } from "@/components/ui/button";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Redacted } from "effect";
import { Component } from "effect/ui";
import { useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  CopyButtonMessage,
  CopyButtonModel,
  copyButtonLabel,
  copyButtonMessages,
  copyButtonStatus,
  WriteClipboard,
  type CopyButtonMessageTranslations,
  type CopyButtonSharedProps,
} from "./index";

export { copyButtonMessages } from "./index";
export type {
  CopyButtonMessages,
  CopyButtonMessageTranslations,
} from "./index";

type CopyButtonProps = Omit<
  ComponentProps<typeof Button>,
  keyof CopyButtonSharedProps | "children" | "onClick"
> &
  Omit<CopyButtonSharedProps, "value" | "variant" | "messages"> & {
    value: string;
    variant?: CopyButtonSharedProps["variant"] | null;
    messages?: CopyButtonMessageTranslations;
    onCopied?: () => void;
    onCopyError?: (error: Error) => void;
  };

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
  const callbacks = useRef({
    onCopied,
    onCopyError,
    failureLabel: labels.copyFailed,
  });
  useLayoutEffect(() => {
    callbacks.current = {
      onCopied,
      onCopyError,
      failureLabel: labels.copyFailed,
    };
  }, [onCopied, onCopyError, labels.copyFailed]);
  const [component] = useState(() =>
    CopyButtonModel.pipe(
      Component.provide(
        WriteClipboard.layerFromWrite(async (text) => {
          const { onCopied, onCopyError, failureLabel } = callbacks.current;
          try {
            await navigator.clipboard.writeText(text);
            onCopied?.();
          } catch (cause) {
            onCopyError?.(
              cause instanceof Error
                ? cause
                : new Error(failureLabel, { cause }),
            );
            throw cause;
          }
        }),
      ),
    ),
  );
  const {
    model: { status },
    send,
  } = useModel(component, {
    value: Redacted.make(value),
    disabled: disabled ?? false,
    resetDelay,
  });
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
