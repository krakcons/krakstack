import { Fragment, type ReactElement } from "react";
import {
  ArrowDown,
  ArrowUp,
  LayoutGrid,
  RotateCcw,
  Rows3,
  Settings2,
  X,
} from "lucide-react";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MenubarTrigger } from "@/components/ui/menubar";
import { cn } from "@/lib/utils";
import type {
  ViewAction,
  ViewButtonProps as ViewButtonOptions,
} from "../schema";
import {
  hasActiveView,
  viewSections,
  viewMessages,
  type ViewEntry,
  type ViewItem,
} from "../index";

export { ViewSchema } from "../schema";
export type { ViewAction, ViewSettings } from "../schema";
export type ViewButtonProps = ViewButtonOptions & { trigger?: ReactElement };

type MenuClasses = Partial<
  Record<
    | "trigger"
    | "content"
    | "subContent"
    | "label"
    | "item"
    | "separator"
    | "subTrigger",
    string | undefined
  >
>;

const icons = {
  rows: Rows3,
  gallery: LayoutGrid,
  asc: ArrowUp,
  desc: ArrowDown,
  clear: X,
};

export const ViewButton = ({
  classes,
  trigger,
  onChange,
  ...props
}: ViewButtonProps & {
  classes?: MenuClasses;
  onChange: (action: ViewAction) => void;
}) => {
  const locale = useKrakstackLocale(props.locale);
  const labels = { ...viewMessages(locale), ...props.labels };
  const sections = viewSections({ ...props, labels });
  if (!sections.length) return null;
  const active = hasActiveView(props);
  const item = (entry: ViewItem) => {
    const Icon = entry.icon && icons[entry.icon];
    const content = (
      <>
        {Icon && <Icon />} {entry.name}
      </>
    );
    if (entry.radio) {
      return (
        <DropdownMenuRadioItem
          data-table-slot="menu-radio-item"
          className={classes?.item}
          value={entry.id}
          onClick={() => onChange(entry.action)}
        >
          {content}
        </DropdownMenuRadioItem>
      );
    }
    if (entry.checked !== undefined) {
      return (
        <DropdownMenuCheckboxItem
          data-table-slot="menu-checkbox-item"
          className={classes?.item}
          checked={entry.checked}
          closeOnClick={false}
          onCheckedChange={() => onChange(entry.action)}
        >
          {content}
        </DropdownMenuCheckboxItem>
      );
    }
    return (
      <DropdownMenuItem
        data-table-slot="menu-item"
        className={classes?.item}
        onClick={() => onChange(entry.action)}
      >
        {content}
      </DropdownMenuItem>
    );
  };
  const renderEntry = (entry: ViewEntry) => {
    if ("action" in entry)
      return <Fragment key={entry.id}>{item(entry)}</Fragment>;
    const Icon = entry.icon && icons[entry.icon];
    return (
      <DropdownMenuSub key={entry.id}>
        <DropdownMenuSubTrigger
          data-table-slot="submenu-trigger"
          className={classes?.subTrigger}
        >
          {Icon && <Icon />} {entry.name}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent
          data-table-slot="submenu"
          className={classes?.subContent}
        >
          {entry.children.map((child) => (
            <Fragment key={child.id}>
              {child.separatorBefore && (
                <DropdownMenuSeparator
                  data-table-slot="menu-separator"
                  className={classes?.separator}
                />
              )}
              {item(child)}
            </Fragment>
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  };
  const triggerProps = {
    "data-table-slot": "menu-trigger",
    "aria-label": trigger ? undefined : labels.view,
    "aria-description": active ? labels.active : undefined,
    title: !trigger && props.iconOnly ? labels.view : undefined,
    className: cn(
      "relative",
      !trigger && props.hideLabelOnMobile && "max-sm:size-9 max-sm:px-0",
      classes?.trigger,
    ),
  };
  const triggerContent = (
    <>
      <Settings2 aria-hidden="true" size={16} />
      {!props.iconOnly && (
        <span
          className={
            props.inMenubar || props.hideLabelOnMobile
              ? "hidden sm:inline"
              : undefined
          }
        >
          {labels.view}
        </span>
      )}
      {active && (
        <span
          aria-hidden="true"
          className="bg-primary ring-background pointer-events-none absolute -end-px -top-px size-2 rounded-full ring-2"
        />
      )}
    </>
  );
  return (
    <DropdownMenu modal={false}>
      {props.inMenubar ? (
        <MenubarTrigger {...triggerProps} render={trigger}>
          {trigger ? undefined : triggerContent}
        </MenubarTrigger>
      ) : (
        <DropdownMenuTrigger
          {...triggerProps}
          render={
            trigger ?? (
              <Button
                variant="outline"
                size={props.iconOnly ? "icon" : "default"}
              />
            )
          }
        >
          {trigger ? undefined : triggerContent}
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent
        data-table-slot="menu"
        align={props.inMenubar || props.hideLabelOnMobile ? "end" : "start"}
        className={cn("w-52 max-w-(--available-width)", classes?.content)}
      >
        {sections.map(({ id, label, entries }, index) => (
          <Fragment key={id}>
            {index > 0 && (
              <DropdownMenuSeparator
                data-table-slot="menu-separator"
                className={classes?.separator}
              />
            )}
            <DropdownMenuGroup>
              <DropdownMenuLabel
                data-table-slot="menu-label"
                className={classes?.label}
              >
                {label}
              </DropdownMenuLabel>
              {id === "display" ? (
                <DropdownMenuRadioGroup value={`layout:${props.value.view}`}>
                  {entries.map(renderEntry)}
                </DropdownMenuRadioGroup>
              ) : (
                entries.map(renderEntry)
              )}
            </DropdownMenuGroup>
          </Fragment>
        ))}
        <DropdownMenuSeparator
          data-table-slot="menu-separator"
          className={classes?.separator}
        />
        <DropdownMenuItem
          data-table-slot="menu-item"
          className={classes?.item}
          disabled={!active}
          onClick={() => onChange({ _tag: "Reset" })}
        >
          <RotateCcw /> {labels.reset}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
