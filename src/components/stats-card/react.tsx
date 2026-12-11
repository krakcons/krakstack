import { cloneElement, isValidElement, type ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { embeddedStatsCardClasses, resolveStatsCardClasses } from "./classes";
import type { StatsCardProps as SharedProps } from "./schema";

export { statsCardTabsClasses } from "./classes";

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
  classes: classOverrides,
  title,
  icon,
  value,
  description,
  children,
  className,
  size = "default",
  variant = "card",
  valueClassName,
}: StatsCardProps) => {
  const statsCardClasses = resolveStatsCardClasses(classOverrides);
  const normalizedIcon = normalizeIcon(icon);

  if (variant === "embedded") {
    return (
      <span className={[embeddedStatsCardClasses.root, classOverrides?.root, className].filter(Boolean).join(" ")}>
        <span className={embeddedStatsCardClasses.header}>{title}{normalizedIcon}</span>
        <span className={[statsCardClasses.value, valueClassName].filter(Boolean).join(" ")}>{value}</span>
        {children}
        {description && <span className={statsCardClasses.description}>{description}</span>}
      </span>
    );
  }

  return (
    <Card
      size={size}
      className={[statsCardClasses.root, className].filter(Boolean).join(" ")}
      key={title}
    >
      <CardHeader className="relative">
        <CardDescription className="flex items-center justify-between gap-2">
          {title}
          {normalizedIcon}
        </CardDescription>
        <CardTitle
          className={[statsCardClasses.value, valueClassName]
            .filter(Boolean)
            .join(" ")}
        >
          {value}
        </CardTitle>
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
      <CardFooter className="flex-col items-start gap-1 text-sm">
        <div className={statsCardClasses.description}>{description}</div>
      </CardFooter>
    </Card>
  );
};
