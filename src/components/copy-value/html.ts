import { Redacted, Schema } from "effect";
import { Command } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { CopyButton } from "@/components/copy-button/html";
import { CopyButtonTranslations } from "@/components/copy-button/index";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Eye, EyeOff } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  CopyValueMessage,
  CopyValueTranslations,
  copyValueBehaviours,
  copyValueMessages,
  copyValueOptions,
  isCopyValueRevealed,
} from "./index";

const Props = Schema.Struct({
  ...copyValueOptions.props.fields,
  label: Schema.String,
  showLabel: Schema.optionalKey(Schema.Boolean),
  copyable: Schema.optionalKey(Schema.Boolean),
  variant: Schema.optionalKey(Schema.Literals(["outline", "ghost"])),
  locale: Schema.optionalKey(Schema.String),
  messages: Schema.optionalKey(CopyValueTranslations),
  copyMessages: Schema.optionalKey(CopyButtonTranslations),
  className: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "CopyValueHtmlProps" });

export type CopyValueProps = typeof Props.Type;
const Input = Html.ref("CopyValueInput", "input");

export const CopyValue = Html.component({
  ...copyValueOptions,
  props: Props,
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
      h.div
        .class(
          cn(
            "focus-within:ring-ring flex min-w-0 items-center gap-1 rounded-md px-2 py-1 focus-within:ring-2",
            props.variant !== "ghost" && "border-input bg-background border",
            props.className,
          ),
        )
        .children(
          h.span
            .class("text-muted-foreground inline-flex shrink-0 empty:hidden")
            .attr("aria-hidden", "true")
            .children(h.slots.icon),
          h.input
            .ref(Input)
            .class(
              cn(
                "min-w-0 flex-1 bg-transparent text-sm outline-none disabled:opacity-50",
                props.variant === "ghost" && "font-mono",
              ),
            )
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
            .disabled(props.disabled ?? false)
            .value(Redacted.value(props.value))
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
                copyVariant: props.variant === "ghost" ? "default" : "large",
                locale,
                ...(props.disabled !== undefined
                  ? { disabled: props.disabled }
                  : {}),
                ...(props.copyMessages ? { messages: props.copyMessages } : {}),
              },
            }),
        ),
    );
  },
});
