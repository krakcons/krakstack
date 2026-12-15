import { Redacted } from "effect";
import { Command } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { Input as EffectInput, InputGroup } from "@/components/effectcn/input";
import { CopyButton } from "@/components/copy-button/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Eye, EyeOff } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  CopyValueMessage,
  copyValueBehaviours,
  copyValueMessages,
  copyValueOptions,
  isCopyValueRevealed,
} from "../index";
import { CopyValuePropsSchema } from "../schema";

export type { CopyValueSharedProps as CopyValueProps } from "../schema";
const Input = Html.ref("CopyValueInput", "input");

export const CopyValue = Html.component({
  ...copyValueOptions,
  props: CopyValuePropsSchema,
  reads: { localeConfig: krakstackLocaleRead },
  slots: ["icon"],
}).make({
  ...copyValueBehaviours,
  update: ($, message) =>
    message._tag === "Focused"
      ? $.run(
          HtmlCommand.select(Input, () => CopyValueMessage.Focused()).pipe(
            Command.asNoop,
          ),
        )
      : copyValueBehaviours.update($, message),
  view: (h, model) => {
    const props = h.props;
    const { label, showLabel } = props;
    const locale = props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = copyValueMessages(locale, props.messages);
    const revealed = isCopyValueRevealed(model, props);
    const masked = props.secret === true && !revealed;
    const id = h.id("value");
    return h.div.class("grid min-w-0 gap-2").children(
      showLabel &&
        h.label.class("text-sm font-medium").attr("for", id).children(label),
      InputGroup(h, {
        class: cn(
          "min-w-0 gap-1 [&>span:not(:empty)+input]:ps-1",
          (props.secret || props.copyable !== false) && "pe-1",
          props.variant === "ghost" &&
            "border-transparent bg-transparent shadow-none",
          props.className,
        ),
      })
        .attr("role", "group")
        .children(
          h.span
            .class(
              cn(
                "text-muted-foreground inline-flex shrink-0 empty:hidden [&_svg]:size-[15px]",
                props.variant !== "ghost" && "ms-2",
              ),
            )
            .attr("aria-hidden", "true")
            .children(h.slots.icon),
          EffectInput(h, {
            props: {
              value: Redacted.value(props.value),
              disabled: props.disabled,
            },
            class: cn(
              "[&[readonly]]:text-foreground [&[readonly]]:bg-transparent",
              props.variant === "ghost" && "ps-0 font-mono",
            ),
          })
            .ref(Input)
            .attrs({
              id,
              type: masked ? "password" : "text",
              "aria-label": masked
                ? `${label}: ${copy.hidden}`
                : showLabel
                  ? undefined
                  : label,
              autocomplete: props.secret ? "off" : undefined,
              readonly: "",
            })
            .on("focus", CopyValueMessage.Focused()),
          props.secret &&
            Button(h, {
              variant: "ghost",
              size: "icon-sm",
              props: { type: "button", disabled: props.disabled },
              onPress: CopyValueMessage.Toggled(),
            })
              .attrs({
                "aria-label": `${revealed ? copy.hide : copy.show} ${label}`,
                "aria-pressed": revealed ? "true" : "false",
              })
              .children(revealed ? EyeOff(h) : Eye(h)),
          props.copyable !== false &&
            CopyButton(h, {
              props: {
                value: props.value,
                valueDescription: label,
                copyVariant: props.variant === "ghost" ? "sm" : "large",
                locale,
                disabled: props.disabled ?? false,
                messages: props.copyMessages ?? {},
              },
            }),
        ),
    );
  },
});
