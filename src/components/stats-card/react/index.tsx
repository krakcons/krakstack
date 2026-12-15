import { cloneElement, isValidElement, type ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  embeddedStatsCardClasses,
  groupedStatsCardClasses,
  resolveStatsCardClasses,
  resolveStatsCardGroupClasses,
} from "../classes";
import type {
  StatsCardGroupProps as SharedGroupProps,
  StatsCardProps as SharedProps,
} from "../schema";

export { statsCardTabsClasses } from "../classes";

export type StatsCardGroupProps = SharedGroupProps & { children: ReactNode };

export const StatsCardGroup = ({ children, ...props }: StatsCardGroupProps) => (
  <div data-stats-card-group="" className={resolveStatsCardGroupClasses(props)}>
    {children}
  </div>
);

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
  active,
  variant = "card",
  valueClassName,
}: StatsCardProps) => {
  const embedded = active !== undefined || variant === "embedded";
  const statsCardClasses = resolveStatsCardClasses(
    classOverrides,
    size,
    embedded,
  );
  const normalizedIcon = normalizeIcon(icon);

  // Use phrasing content when the card is inside a tab button.
  if (embedded) {
    return (
      <span
        className={[
          embeddedStatsCardClasses.root,
          active && embeddedStatsCardClasses.active,
          classOverrides?.root,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <span className={embeddedStatsCardClasses.header}>
          <span className={embeddedStatsCardClasses.title}>{title}</span>
          {normalizedIcon}
        </span>
        <span
          className={[statsCardClasses.value, valueClassName]
            .filter(Boolean)
            .join(" ")}
        >
          {value}
        </span>
        {children}
        {description && (
          <span className={statsCardClasses.description}>{description}</span>
        )}
      </span>
    );
  }

  return (
    <Card
      size={size}
      className={[
        statsCardClasses.root,
        groupedStatsCardClasses.root,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      key={title}
    >
      <CardHeader
        className={`relative min-w-0 ${groupedStatsCardClasses.section}`}
      >
        <CardDescription className={embeddedStatsCardClasses.header}>
          <span className={embeddedStatsCardClasses.title}>{title}</span>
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
      {children ? (
        <CardContent className={groupedStatsCardClasses.section}>
          {children}
        </CardContent>
      ) : null}
      {description && (
        <CardFooter
          className={`flex-col items-start gap-1 text-sm ${groupedStatsCardClasses.section}`}
        >
          <div className={statsCardClasses.description}>{description}</div>
        </CardFooter>
      )}
    </Card>
  );
};
