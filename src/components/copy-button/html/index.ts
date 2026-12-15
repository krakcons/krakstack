import { Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Check, Copy, TriangleAlert } from "@/lib/lucide-effect";
import {
  CopyButtonMessage,
  WriteClipboard,
  copyButtonBehaviours,
  copyButtonLabel,
  copyButtonMessages,
  copyButtonOptions,
  copyButtonStatus,
} from "../index";
import { copyButtonSharedProps, copyButtonVariants } from "../schema";

export { WriteClipboard } from "../index";

const Props = Schema.Struct({
  ...copyButtonSharedProps.fields,
  accessibleLabel: Schema.optionalKey(Schema.String),
  variant: Schema.optionalKey(
    Schema.Literals([...copyButtonVariants, "brand"]),
  ),
  className: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "CopyButtonHtmlProps" });

export type CopyButtonProps = typeof Props.Type;

export const CopyButton = Html.component({
  ...copyButtonOptions,
  props: Props,
  reads: { localeConfig: krakstackLocaleRead },
})
  .make({
    ...copyButtonBehaviours,
    view: (h, { status }) => {
      const props = h.props;
      const labels = copyButtonMessages(
        props.locale ?? h.reads.localeConfig?.locale,
        props.messages,
      );
      const large = props.copyVariant === "large";
      return Button(h, {
        class: props.className,
        variant: props.variant ?? "ghost",
        size: large ? "sm" : props.copyVariant === "sm" ? "icon-sm" : "icon",
        props: { type: "button", disabled: props.disabled },
        onPress: CopyButtonMessage.Pressed(),
      })
        .attr(
          "aria-label",
          props.accessibleLabel ??
            copyButtonLabel(labels.copy, props.valueDescription),
        )
        .children(
          h.span
            .class("sr-only")
            .attrs({ role: "status", "aria-live": "polite" })
            .children(copyButtonStatus(status, labels, props.valueDescription)),
          status === "copied"
            ? Check(h)
            : status === "failed"
              ? TriangleAlert(h)
              : Copy(h),
          large && h.span.children(labels.copy),
        );
    },
  })
  .pipe(Component.provide(WriteClipboard.browser));
