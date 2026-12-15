"use client";

import { Check, LoaderCircle, RotateCcw } from "lucide-react";
import { Component } from "effect/ui";
import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { React } from "@/lib/effect-ui-adapter/react";
import { cn } from "@/lib/utils";
import { resolveAsyncActionButtonClasses } from "../classes";
import {
  AsyncActionButtonMessage,
  AsyncActionButtonModel,
  getAsyncActionButtonFeedback,
  getAsyncActionButtonMessages,
  RunAsyncAction,
} from "../index";
import type { AsyncActionButtonSharedProps } from "../schema";

export type { AsyncActionButtonMessages } from "../index";

export type AsyncActionButtonProps = Omit<
  ComponentProps<typeof Button>,
  | keyof AsyncActionButtonSharedProps
  | "onClick"
  | "type"
  | "render"
  | "nativeButton"
  | "aria-busy"
> &
  AsyncActionButtonSharedProps & {
    onAction: () => Promise<void>;
    onPendingChange?: (pending: boolean) => void;
  };

/** Runs only on activation. Failures stay local; raw error details are never rendered. */
export const AsyncActionButton = ({
  classes: classOverrides,
  onAction,
  onPendingChange,
  children,
  disabled,
  locale: override,
  messages,
  containerClassName,
  ...props
}: AsyncActionButtonProps) => {
  const asyncActionButtonClasses =
    resolveAsyncActionButtonClasses(classOverrides);
  const copy = getAsyncActionButtonMessages(
    useKrakstackLocale(override),
    messages,
  );
  const callbacks = useRef({ onAction, onPendingChange });
  useLayoutEffect(() => {
    callbacks.current = { onAction, onPendingChange };
  }, [onAction, onPendingChange]);
  const [component] = useState(() =>
    AsyncActionButtonModel.pipe(
      Component.provide(
        RunAsyncAction.layerFromAction(async () => {
          const { onAction, onPendingChange } = callbacks.current;
          onPendingChange?.(true);
          try {
            await onAction();
          } finally {
            // The host promise and its paired notification outlive the view.
            onPendingChange?.(false);
          }
        }),
      ),
    ),
  );
  const {
    model: { status },
    send,
  } = React.useView(component, {
    disabled: disabled ?? false,
  });
  const { label, announcement } = getAsyncActionButtonFeedback(status, copy);

  return (
    <span
      data-slot="async-action-button"
      data-state={status}
      className={cn(asyncActionButtonClasses.root, containerClassName)}
    >
      <Button
        {...props}
        type="button"
        disabled={disabled || status === "pending"}
        aria-busy={status === "pending"}
        onClick={() => send(AsyncActionButtonMessage.Activated())}
      >
        {status === "pending" ? (
          <LoaderCircle
            aria-hidden="true"
            className={asyncActionButtonClasses.pendingIcon}
          />
        ) : status === "success" ? (
          <Check aria-hidden="true" />
        ) : status === "error" ? (
          <RotateCcw aria-hidden="true" />
        ) : null}
        {label ?? children}
      </Button>
      <span
        data-slot="async-action-feedback"
        role="status"
        className={
          status === "error" ? asyncActionButtonClasses.error : "sr-only"
        }
      >
        {announcement}
      </span>
    </span>
  );
};
