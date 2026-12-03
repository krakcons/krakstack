import { cn } from "@/lib/utils";
import type { LoadingProps } from "./schema";

export const resolveLoadingClasses = ({
  classes,
  variant,
  className,
}: LoadingProps) => ({
  root: cn(
    classes?.root ??
      "text-muted-foreground flex items-center justify-center gap-2 text-sm",
    variant === "centered" && (classes?.centered ?? "min-h-[50svh] w-full"),
    className,
  ),
  icon: classes?.icon ?? "size-4 motion-safe:animate-spin",
});
