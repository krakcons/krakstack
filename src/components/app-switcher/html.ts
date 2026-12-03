import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Menu } from "effect/ui/kit";
import { Grip } from "lucide";
import {
  MenuGroup,
  MenuLabel,
  MenuLinkItem,
  MenuPopup,
  MenuPositioner,
  MenuTrigger,
} from "@/components/effectcn/menu";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Check, createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  AppSwitcherMessage as Message,
  appSwitcherBehaviours,
  appSwitcherMessages,
  appSwitcherOptions,
} from "./index";
import { AppSwitcherItemSchema, AppSwitcherPropsSchema } from "./schema";

export type { AppSwitcherMessages } from "./schema";
const GripIcon = createLucideIcon(Grip);
const IconNode = Schema.mutable(
  Schema.Array(
    Schema.mutable(
      Schema.Tuple([
        Schema.String,
        Schema.Record(
          Schema.String,
          Schema.UndefinedOr(Schema.Union([Schema.String, Schema.Number])),
        ),
      ]),
    ),
  ),
);
const Item = AppSwitcherItemSchema.mapFields((fields) => ({
  ...fields,
  icon: Schema.optional(IconNode),
  badge: Schema.optional(Schema.String),
}));
const Props = AppSwitcherPropsSchema.mapFields((fields) => ({
  ...fields,
  items: Schema.Array(Item),
}));
export type AppSwitcherItem = typeof Item.Type;
export type AppSwitcherProps = typeof Props.Type;

export const AppSwitcher = Html.component({
  ...appSwitcherOptions,
  props: Props,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...appSwitcherBehaviours,
  view: (h, open) => {
    const {
      items,
      currentApp,
      disabled,
      className,
      contentClassName,
      locale,
      messages,
    } = h.props;
    const copy = appSwitcherMessages(
      locale ?? h.reads.localeConfig?.locale,
      messages,
    );
    return Menu(h, {
      props: {
        open: open && !disabled,
        align: "end",
        items: items.map((item) => ({
          value: item.id,
          label: item.label,
          disabled: item.disabled,
        })),
      },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: () => undefined,
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu, { class: className, disabled, size: "icon" })
            .attrs({
              "data-component": "app-switcher",
              "aria-label": copy.label,
            })
            .children(GripIcon(h)),
          MenuPositioner(h, menu, { class: "z-50" }).children(
            MenuPopup(h, menu, {
              class: cn(
                "w-80 min-w-0 motion-reduce:transition-none",
                contentClassName,
              ),
            })
              .attr("data-component", "app-switcher-content")
              .children(
                MenuGroup(h, menu, { group: "apps" }).children(
                  MenuLabel(h, menu, { group: "apps" }).children(copy.label),
                  items.length === 0 &&
                    h.p
                      .class("text-muted-foreground px-2 py-3 text-sm")
                      .children(copy.empty),
                  ...items.map((item) =>
                    MenuLinkItem(h, menu, {
                      value: item.id,
                      href: item.href,
                      closeOnClick: true,
                      class: "gap-3 py-3 text-sm whitespace-normal",
                    })
                      .attrs({
                        href: item.disabled ? undefined : item.href,
                        "aria-current":
                          item.id === currentApp ? "page" : undefined,
                        "data-component": "app-switcher-item",
                      })
                      .children(
                        item.icon &&
                          h.span
                            .class(
                              "flex size-9 shrink-0 items-center justify-center rounded-md border",
                            )
                            .children(
                              createLucideIcon(item.icon)(h, { size: 16 }),
                            ),
                        h.span
                          .class("flex min-w-0 flex-1 flex-col gap-1")
                          .children(
                            h.span
                              .class("flex min-w-0 items-center gap-2")
                              .children(
                                h.span
                                  .class("truncate font-medium")
                                  .children(item.label),
                                item.badge &&
                                  h.span
                                    .class(
                                      "bg-secondary text-secondary-foreground rounded px-1.5 text-xs",
                                    )
                                    .children(item.badge),
                              ),
                            item.description &&
                              h.span
                                .class("text-muted-foreground text-xs")
                                .children(item.description),
                          ),
                        item.id === currentApp && Check(h, { size: 16 }),
                        item.id === currentApp &&
                          h.span.class("sr-only").children(copy.current),
                      ),
                  ),
                ),
              ),
          ),
        ),
    });
  },
});
