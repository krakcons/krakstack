import { Html } from "effect/ui/html";
import { Collapsible } from "effect/ui/kit";
import { Button } from "@/components/effectcn/button";
import {
  permissionsInputActionsClass,
  permissionsInputClasses,
  permissionsInputHeaderClass,
} from "./classes";
import {
  hasSelection,
  PermissionsInputMessage as Message,
  permissionsInputBehaviours,
  permissionsInputOptions,
  selectedCount,
} from "./index";

export type { PermissionsInputChange } from "./index";
export type { PermissionsInputGroup, PermissionsInputProps } from "./schema";

export const PermissionsInput = Html.component(permissionsInputOptions).make({
  ...permissionsInputBehaviours,
  view: (h, model) => {
    const { groups, selected, disabled } = h.props;
    const classes = permissionsInputClasses(h.props.classes);
    if (!groups.length) return h.div.attr("hidden", "");
    const titleId = h.id("title");
    return h.fieldset
      .class("grid min-w-0 gap-3")
      .attr("aria-labelledby", titleId)
      .children(
        h.div.class(permissionsInputHeaderClass).children(
          h.span
            .id(titleId)
            .class("text-sm font-medium")
            .children(h.props.title),
          h.div.class(permissionsInputActionsClass).children(
            Button(h, {
              props: { type: "button", disabled },
              size: "sm",
              variant: "outline",
              onPress: Message.All({ checked: true }),
            }).children(h.props.selectAllLabel),
            hasSelection(h.props) &&
              Button(h, {
                props: { type: "button", disabled },
                size: "sm",
                variant: "outline",
                onPress: Message.All({ checked: false }),
              }).children(h.props.clearAllLabel),
          ),
        ),
        h.props.description &&
          h.p
            .class("text-muted-foreground text-sm")
            .children(h.props.description),
        h.div.class(classes.groups).children(
          groups.map(({ id, label, options }) =>
            Collapsible(h, {
              key: id,
              props: { open: model.includes(id) },
              onEmit: {
                Toggled: ({ open }) => Message.Group({ id, open }),
                Settled: () => undefined,
              },
              view: (parts) =>
                parts.root(h.div).children(
                  parts
                    .trigger(
                      h.button.class(classes.trigger).attr("type", "button"),
                    )
                    .children(
                      h.span.children(label),
                      " ",
                      h.span
                        .attr("data-slot", "badge")
                        .class(
                          "bg-secondary text-secondary-foreground inline-flex h-5 shrink-0 items-center justify-center rounded-full border border-transparent px-2 text-xs font-medium whitespace-nowrap tabular-nums",
                        )
                        .children(
                          `${selectedCount(options, selected)}/${options.length}`,
                        ),
                    ),
                  parts.panel(h.div.class(classes.options))?.children(
                    options.map((option) =>
                      h.label
                        .key(option.id)
                        .class("flex items-center gap-2 text-sm")
                        .children(
                          h.input
                            .class("accent-primary")
                            .attrs({
                              type: "checkbox",
                              checked:
                                selected[option.id] === true ? "" : undefined,
                              disabled: disabled ? "" : undefined,
                            })
                            .on("change", ({ checked }) =>
                              Message.Toggle({
                                id: option.id,
                                checked: Boolean(checked),
                              }),
                            ),
                          option.label,
                        ),
                    ),
                  ),
                ),
            }),
          ),
        ),
      );
  },
});
