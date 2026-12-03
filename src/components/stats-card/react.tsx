import { cloneElement, isValidElement, type ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { statsCardClass, statsCardValueClass } from "./classes";
import type { StatsCardProps as SharedProps } from "./schema";

export type StatsCardProps = SharedProps & {
  icon: ReactNode;
  children?: ReactNode;
};

const normalizeIcon = (icon: ReactNode) => {
  if (!isValidElement<{ className?: string }>(icon)) return icon;

  return cloneElement(icon, {
    className: ["size-4", icon.props.className].filter(Boolean).join(" "),
  });
};

export const StatsCard = ({
  title,
  icon,
  value,
  description,
  children,
  className,
  size = "default",
  valueClassName,
}: StatsCardProps) => {
  const normalizedIcon = normalizeIcon(icon);

  return (
    <Card
      size={size}
      className={[statsCardClass, className].filter(Boolean).join(" ")}
      key={title}
    >
      <CardHeader className="relative">
        <CardDescription className="flex items-center justify-between gap-2">
          {title}
          {normalizedIcon}
        </CardDescription>
        <CardTitle
          className={[statsCardValueClass, valueClassName]
            .filter(Boolean)
            .join(" ")}
        >
          {value}
        </CardTitle>
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
      <CardFooter className="flex-col items-start gap-1 text-sm">
        <div className="text-muted-foreground text-xs">{description}</div>
      </CardFooter>
    </Card>
  );
};
