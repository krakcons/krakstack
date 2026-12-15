import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";
import { appBrandClasses } from "../classes";
import type { AppBrandSharedProps } from "../schema";

export type { AppBrandClassNames } from "../schema";

type AppBrandVisualProps =
  { icon: LucideIcon } | { imageSrc: string; icon?: LucideIcon };

export type AppBrandProps = AppBrandSharedProps &
  AppBrandVisualProps &
  Omit<ComponentProps<"div">, keyof AppBrandSharedProps | "children">;

export function AppBrand({
  label,
  subtitle,
  icon: Icon,
  imageSrc,
  className,
  classNames,
  classes: classOverrides,
  variant,
  ...props
}: AppBrandProps) {
  const classes = appBrandClasses(
    {
      label,
      subtitle,
      className,
      classNames,
      classes: classOverrides,
      variant,
    },
    Boolean(imageSrc),
  );
  return (
    <div data-slot="app-brand" className={classes.root} {...props}>
      <div data-slot="app-brand-visual" className={classes.visual}>
        {imageSrc ? (
          <img
            data-slot="app-brand-image"
            src={imageSrc}
            alt={label}
            className={classes.image}
          />
        ) : Icon ? (
          <Icon
            data-slot="app-brand-icon"
            className={classes.icon}
            color={classes.iconColor}
          />
        ) : null}
      </div>
      <div data-slot="app-brand-content" className={classes.content}>
        <span data-slot="app-brand-label" className={classes.label}>
          {label}
        </span>
        {subtitle ? (
          <span data-slot="app-brand-subtitle" className={classes.subtitle}>
            {subtitle}
          </span>
        ) : null}
      </div>
    </div>
  );
}
