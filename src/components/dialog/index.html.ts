import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { Dialog as KitDialog } from "@effect/ui-kit";
import { buttonStyle } from "../button/index";
import "../button/states.css";
import {
  defaultDialogStyles,
  dialogCloseIcon,
  dialogCloseStyles,
  type DialogProps,
} from "./index";
import "./motion.css";

export const Dialog = <Msg, R = never>(
  h: View.WithTags<Msg, unknown, Html.Elements>,
  {
    open,
    closeLabel,
    closeStyle = "icon",
    dismissDisabled,
    style,
    triggerLabel,
    title,
    description,
    headerRole,
    onOpen,
    onClose,
    children,
  }: DialogProps & {
    triggerLabel: string;
    title: View.Content<NoInfer<Msg>, R> | string;
    description?: string | undefined;
    headerRole?: "status" | undefined;
    onOpen: () => NoInfer<Msg> | undefined;
    onClose: () => NoInfer<Msg> | undefined;
    children?: View.Content<NoInfer<Msg>, R> | undefined;
  },
) => {
  const styles = defaultDialogStyles;
  const icon = closeStyle === "icon";
  return KitDialog(h, {
    props: { open },
    onEmit: {
      RequestedOpen: onOpen,
      RequestedClose: () => (dismissDisabled ? undefined : onClose()),
      Settled: () => undefined,
    },
    view: (dialog) => {
      const close = dialog
        .close(
          h.button
            .attr("data-krak-button", "")
            .style(
              buttonStyle({
                variant: icon ? "ghost" : "outline",
                size: icon ? "icon-sm" : "default",
                style: dialogCloseStyles[closeStyle],
              }),
            )
            .attr("aria-label", icon ? closeLabel : undefined)
            .disabled(dismissDisabled === true),
        )
        .children(
          icon
            ? h.svg
                .attr("aria-hidden", "true")
                .attr("viewBox", "0 0 24 24")
                .attr("fill", "none")
                .attr("stroke", "currentColor")
                .attr("stroke-width", "2")
                .attr("stroke-linecap", "round")
                .attr("stroke-linejoin", "round")
                .children(h.path.attr("d", dialogCloseIcon))
            : closeLabel,
        );
      return h.div(
        dialog
          .trigger(
            h.button
              .attr("data-krak-button", "")
              .style(buttonStyle({ variant: "outline" })),
          )
          .children(triggerLabel),
        dialog.portal(h.div)?.children(
          dialog.backdrop(
            h.div.attr("data-krak-dialog", "backdrop").style(styles.backdrop),
          ),
          dialog.viewport(h.div.style(styles.viewport)).children(
            dialog
              .popup(
                h.div
                  .attr("data-krak-dialog", "popup")
                  .style({ ...styles.popup, ...style }),
              )
              .children(
                h.div
                  .style(
                    icon
                      ? { ...styles.header, paddingInlineEnd: "2rem" }
                      : styles.header,
                  )
                  .attr("role", headerRole)
                  .children(
                    dialog.title(h.h2.style(styles.title)).children(title),
                    description &&
                      dialog
                        .description(h.p.style(styles.description))
                        .children(description),
                  ),
                icon && close,
                children,
                !icon && close,
              ),
          ),
        ),
      );
    },
  });
};
