"use client";

import type { ComponentProps } from "react";
import { Switch as Primitive } from "@base-ui/react/switch";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { cn } from "@/lib/utils";

export type SwitchProps = Omit<
  ComponentProps<typeof Primitive.Root>,
  "children" | "className" | "nativeButton" | "render"
> & {
  className?: string;
  variant?: "rectangular" | "rounded";
  showText?: boolean;
  animated?: boolean;
  locale?: string;
  labels?: { on: string; off: string };
};

export const Switch = ({
  variant = "rectangular",
  showText = true,
  animated = false,
  locale,
  labels,
  className,
  ...props
}: SwitchProps) => {
  const language = useKrakstackLocale(locale).split("-")[0]?.toLowerCase();
  const text =
    labels ??
    (language === "fr" ? { on: "OUI", off: "NON" } : { on: "ON", off: "OFF" });
  return (
    <Primitive.Root
      {...props}
      nativeButton
      render={<button type="button" />}
      data-slot="switch"
      data-variant={variant}
      className={cn(
        "group/switch bg-muted text-muted-foreground ring-input data-checked:bg-primary data-checked:text-primary-foreground relative inline-grid h-7 min-w-14 shrink-0 grid-cols-2 items-center ring-1 select-none ring-inset",
        "focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 data-disabled:opacity-50",
        variant === "rounded" ? "rounded-full" : "rounded-[4px]",
        animated &&
          "focus-visible:transition-none motion-safe:transition-colors motion-safe:duration-150",
        className,
      )}
    >
      {showText && (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "px-0.5 text-center text-[9px] font-bold opacity-0 group-data-checked/switch:opacity-100",
              animated &&
                "group-focus-visible/switch:transition-none motion-safe:transition-opacity motion-safe:duration-150",
            )}
          >
            {text.on}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "px-0.5 text-center text-[9px] font-bold group-data-checked/switch:opacity-0",
              animated &&
                "group-focus-visible/switch:transition-none motion-safe:transition-opacity motion-safe:duration-150",
            )}
          >
            {text.off}
          </span>
        </>
      )}
      <Primitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-background ring-border pointer-events-none absolute start-[3px] top-[3px] size-[22px] shadow-sm ring-1 data-checked:start-[calc(100%-25px)]",
          animated &&
            "group-focus-visible/switch:transition-none motion-safe:transition-[inset-inline-start] motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          variant === "rounded" ? "rounded-full" : "rounded-[3px]",
        )}
      />
    </Primitive.Root>
  );
};
