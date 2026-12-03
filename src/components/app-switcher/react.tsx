import { Check, Grip } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { cn } from "@/lib/utils";

import { appSwitcherMessages } from "./index";
import type {
  AppSwitcherSharedItem,
  AppSwitcherProps as SharedProps,
} from "./schema";

export type { AppSwitcherMessages } from "./schema";
export type AppSwitcherItem = AppSwitcherSharedItem & {
  icon?: ReactNode;
  badge?: ReactNode;
};

export type AppSwitcherProps = Omit<SharedProps, "items"> & {
  items: readonly AppSwitcherItem[];
};

/** Navigation only: the host supplies trusted destinations and available apps. */
export const AppSwitcher = ({
  items,
  currentApp,
  disabled,
  className,
  contentClassName,
  locale: override,
  messages,
}: AppSwitcherProps) => {
  const locale = useKrakstackLocale(override);
  const copy = appSwitcherMessages(locale, messages);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            data-component="app-switcher"
            type="button"
            variant="outline"
            size="icon"
            className={className}
            disabled={disabled}
            aria-label={copy.label}
          />
        }
      >
        <Grip aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        data-component="app-switcher-content"
        align="end"
        className={cn("w-80 max-w-[calc(100vw-2rem)]", contentClassName)}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>{copy.label}</DropdownMenuLabel>
          {items.length === 0 ? (
            <p className="text-muted-foreground px-2 py-3 text-sm">
              {copy.empty}
            </p>
          ) : null}
          {items.map((item) => (
            <DropdownMenuItem
              data-component="app-switcher-item"
              key={item.id}
              disabled={item.disabled}
              render={
                <a
                  href={item.disabled ? undefined : item.href}
                  aria-current={item.id === currentApp ? "page" : undefined}
                />
              }
              className="gap-3 py-3"
            >
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-md border"
                >
                  {item.icon}
                </span>
              ) : null}
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-medium">{item.label}</span>
                  {item.badge}
                </span>
                {item.description ? (
                  <span className="text-muted-foreground text-xs">
                    {item.description}
                  </span>
                ) : null}
              </span>
              {item.id === currentApp ? (
                <>
                  <Check aria-hidden="true" />
                  <span className="sr-only">{copy.current}</span>
                </>
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
