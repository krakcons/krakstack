import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Menu } from "effect/ui/kit";
import {
  MenuCheckboxItem,
  MenuItem,
  MenuPopup,
  MenuPositioner,
  MenuRadioItem,
  MenuSeparator,
  MenuSubTrigger,
  MenuTrigger,
  type MenuParts,
} from "@/components/effectcn/menu";
import { MenubarTrigger } from "@/components/effectcn/menubar";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  ArrowDown,
  ArrowUp,
  LayoutGrid,
  RotateCcw,
  Rows3,
  Settings2,
  X,
} from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  hasActiveView,
  viewButtonBehaviours,
  viewButtonOptions,
  ViewMessage as Message,
  viewMessages,
  viewSections,
  type ViewEntry,
  type ViewItem,
} from "../index";

export { ViewSchema } from "../schema";
export type { ViewAction, ViewSettings } from "../schema";

const propsSchema = Schema.Struct({
  ...viewButtonOptions.props.fields,
  customTrigger: Schema.optionalKey(Schema.Boolean),
  triggerClassName: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "HtmlViewButtonProps" });
export type ViewButtonProps = typeof propsSchema.Type;

const icons = {
  asc: ArrowUp,
  desc: ArrowDown,
  rows: Rows3,
  gallery: LayoutGrid,
  clear: X,
};

export const ViewButton = Html.component({
  ...viewButtonOptions,
  props: propsSchema,
  slots: ["trigger"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...viewButtonBehaviours,
  view: (h, model) => {
    const locale = h.props.locale ?? h.reads.localeConfig?.locale;
    const labels = { ...viewMessages(locale), ...h.props.labels };
    const sections = viewSections({ ...h.props, labels });
    if (!sections.length) return h.div.attr("hidden", "");
    const active = hasActiveView(h.props);
    const triggerClass = cn(
      "relative",
      h.props.hideLabelOnMobile && "max-sm:size-9 max-sm:px-0",
      h.props.triggerClassName,
    );
    const entries = sections.flatMap((section) => section.entries);
    const heading = (label: string) =>
      h.div
        .class("px-2 py-1.5 text-xs font-medium text-muted-foreground")
        .children(label);
    const icon = (name: ViewItem["icon"]) =>
      name && icons[name](h, { size: 16 });
    const renderItem = (menu: MenuParts, entry: ViewItem) => {
      const options = { value: entry.id };
      const part = entry.radio
        ? MenuRadioItem(h, menu, options)
        : entry.checked !== undefined
          ? MenuCheckboxItem(h, menu, { ...options, closeOnClick: false })
          : MenuItem(h, menu, options);
      return h.div
        .key(entry.id)
        .children(
          entry.separatorBefore && MenuSeparator(h, menu),
          part.children(icon(entry.icon), entry.name),
        );
    };
    const pick = (items: readonly ViewEntry[], id: string) => {
      const entry = items.find((item) => item.id === id);
      return entry && "action" in entry
        ? Message.Picked({ action: entry.action })
        : undefined;
    };
    const renderEntry = (menu: MenuParts, entry: ViewEntry) =>
      "action" in entry
        ? renderItem(menu, entry)
        : Menu(h, {
            key: entry.id,
            props: {
              parentItem: entry.id,
              open: model.open && model.submenu === entry.id,
              items: entry.children.map(({ id, name, checked }) => ({
                value: id,
                label: name,
                checked,
              })),
              locale,
            },
            onEmit: {
              RequestedOpen: () => Message.SubmenuOpened({ id: entry.id }),
              RequestedClose: () => Message.SubmenuClosed({ id: entry.id }),
              Picked: ({ value }) => pick(entry.children, value),
              Highlighted: () => undefined,
              RequestedQuery: () => undefined,
              Settled: () => undefined,
            },
            view: (sub) =>
              h.div.children(
                MenuSubTrigger(h, menu, sub, { value: entry.id }).children(
                  icon(entry.icon),
                  entry.name,
                ),
                MenuPositioner(h, sub).children(
                  MenuPopup(h, sub).children(
                    sub
                      .list(h.div)
                      .children(
                        entry.children.map((item) => renderItem(sub, item)),
                      ),
                  ),
                ),
              ),
          });
    return Menu(h, {
      props: {
        open: model.open,
        modal: false,
        align: h.props.inMenubar || h.props.hideLabelOnMobile ? "end" : "start",
        locale,
        items: [
          ...entries.map((entry) => ({
            value: entry.id,
            label: entry.name,
            checked: "action" in entry ? entry.checked : undefined,
          })),
          { value: "reset", label: labels.reset, disabled: !active },
        ],
      },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: ({ value }) =>
          value === "reset"
            ? Message.Picked({ action: { _tag: "Reset" } })
            : pick(entries, value),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      view: (menu) =>
        h.div.children(
          (h.props.inMenubar
            ? MenubarTrigger(h, menu, { class: triggerClass })
            : MenuTrigger(h, menu, {
                class: triggerClass,
                size: h.props.iconOnly ? "icon" : "default",
              })
          )
            .attr("aria-label", labels.view)
            .attr("aria-description", active ? labels.active : undefined)
            .attr("title", h.props.iconOnly ? labels.view : undefined)
            .children(
              h.props.customTrigger
                ? h.slots.trigger
                : [
                    Settings2(h, { size: 16 }),
                    !h.props.iconOnly &&
                      h.span
                        .class(
                          h.props.hideLabelOnMobile ? "hidden sm:inline" : "",
                        )
                        .children(labels.view),
                  ],
              active &&
                h.span
                  .attr("aria-hidden", "true")
                  .class(
                    "bg-primary ring-background pointer-events-none absolute -end-px -top-px size-2 rounded-full ring-2",
                  ),
            ),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              menu.list(h.div).children(
                sections.map(({ id, label, entries }, index) =>
                  h.div.key(id).children(
                    index > 0 && MenuSeparator(h, menu),
                    h.div
                      .attrs({ role: "group", "aria-label": label })
                      .children(
                        heading(label),
                        entries.map((entry) => renderEntry(menu, entry)),
                      ),
                  ),
                ),
                MenuSeparator(h, menu),
                MenuItem(h, menu, { value: "reset" }).children(
                  RotateCcw(h, { size: 16 }),
                  labels.reset,
                ),
              ),
            ),
          ),
        ),
    });
  },
});
