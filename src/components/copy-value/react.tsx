"use client";

import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { Redacted } from "effect";
import { useId } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  CopyButton,
  type CopyButtonMessageTranslations,
} from "@/components/ui/copy-button";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  CopyValueMessage,
  CopyValueModel,
  copyValueMessages,
  isCopyValueRevealed,
  type CopyValueMessages,
} from "./index";

export type { CopyValueMessages } from "./index";
export type CopyValueProps = {
  value: string;
  label: string;
  showLabel?: boolean;
  icon?: LucideIcon;
  secret?: boolean;
  variant?: "outline" | "ghost";
  disabled?: boolean;
  copyable?: boolean;
  autoHideDelay?: number;
  className?: string;
  locale?: string;
  messages?: Partial<Record<string, Partial<CopyValueMessages>>>;
  copyMessages?: CopyButtonMessageTranslations;
};

/** Masking is presentation, not a security boundary. Never logs the value. */
export const CopyValue = ({
  value,
  label,
  showLabel = false,
  icon: Icon,
  secret = false,
  variant = "outline",
  disabled,
  copyable = true,
  autoHideDelay = 0,
  className,
  locale: override,
  messages,
  copyMessages,
}: CopyValueProps) => {
  const inputId = useId();
  const locale = useKrakstackLocale(override);
  const copy = copyValueMessages(locale, messages);
  const props = {
    value: Redacted.make(value),
    disabled: disabled ?? false,
    secret,
    autoHideDelay,
  };
  const { model, send } = useModel(CopyValueModel, props);
  const revealed = isCopyValueRevealed(model, props);

  const input = (
    <InputGroup
      className={cn(
        "min-w-0",
        variant === "ghost" &&
          "border-0 bg-transparent shadow-none dark:bg-transparent",
        className,
      )}
    >
      <InputGroupInput
        id={showLabel ? inputId : undefined}
        className={variant === "ghost" ? "pl-0 font-mono" : undefined}
        aria-label={
          secret && !revealed
            ? `${label}: ${copy.hidden}`
            : showLabel
              ? undefined
              : label
        }
        value={value}
        type={secret && !revealed ? "password" : "text"}
        autoComplete={secret ? "off" : undefined}
        readOnly
        disabled={disabled}
        onFocus={(event) => event.currentTarget.select()}
      />
      {Icon && (
        <InputGroupAddon align="inline-start">
          <Icon aria-hidden="true" />
        </InputGroupAddon>
      )}
      <InputGroupAddon align="inline-end" className="gap-0">
        {secret ? (
          <InputGroupButton
            type="button"
            size="icon-sm"
            variant="ghost"
            disabled={disabled}
            aria-label={`${revealed ? copy.hide : copy.show} ${label}`}
            aria-pressed={revealed}
            onClick={() => send(CopyValueMessage.Toggled())}
          >
            {revealed ? (
              <EyeOff aria-hidden="true" />
            ) : (
              <Eye aria-hidden="true" />
            )}
          </InputGroupButton>
        ) : null}
        {copyable ? (
          <CopyButton
            type="button"
            value={value}
            valueDescription={label}
            disabled={disabled}
            variant="ghost"
            copyVariant={variant === "ghost" ? "default" : "large"}
            locale={locale}
            messages={copyMessages}
          />
        ) : null}
      </InputGroupAddon>
    </InputGroup>
  );
  return showLabel ? (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      {input}
    </div>
  ) : (
    input
  );
};
