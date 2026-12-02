import { cn } from "@/lib/utils";
import type { LoadingVariant } from "./index";

export const loadingClass = (variant?: LoadingVariant, className?: string) =>
  cn(
    "text-muted-foreground flex items-center justify-center gap-2 text-sm",
    variant === "centered" && "min-h-[50svh] w-full",
    className,
  );

export const loadingIconClass = "size-4 motion-safe:animate-spin";
