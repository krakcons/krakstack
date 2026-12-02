import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Dialog as KitDialog } from "effect/ui/kit";
import "../button/styles.css";
import { dialogCloseIcon, type DialogProps } from "./index";
import "./styles.css";

export const Dialog = <Msg, R = never>(
  h: View.WithTags<Msg, unknown, Html.Elements>,
  {
    open,
    closeLabel,
    dismissDisabled,
    className,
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
            .class("krak-button", "krak-dialog-close")
            .attr("data-krak-button", "ghost")
            .attr("data-size", "icon-sm")
            .attr("aria-label", closeLabel)
            .disabled(dismissDisabled === true),
        )
        .children(
          h.svg
            .attr("aria-hidden", "true")
            .attr("viewBox", "0 0 24 24")
            .attr("fill", "none")
            .attr("stroke", "currentColor")
            .attr("stroke-width", "2")
            .attr("stroke-linecap", "round")
            .attr("stroke-linejoin", "round")
            .children(h.path.attr("d", dialogCloseIcon)),
        );
      return h.div(
        dialog
          .trigger(
            h.button
              .class("krak-button")
              .attr("data-krak-button", "outline")
              .attr("data-size", "default"),
          )
          .children(triggerLabel),
        dialog.portal(h.div)?.children(
          dialog.backdrop(
            h.div
              .class("krak-dialog-backdrop")
              .attr("data-krak-dialog", "backdrop"),
          ),
          dialog.viewport(h.div.class("krak-dialog-viewport")).children(
            dialog
              .popup(
                h.div
                  .class("krak-dialog-popup", className)
                  .attr("data-krak-dialog", "popup")
                  .style(style ?? {}),
              )
              .children(
                h.div
                  .class("krak-dialog-header")
                  .attr("role", headerRole)
                  .children(
                    dialog
                      .title(h.h2.class("krak-dialog-title"))
                      .children(title),
                    description &&
                      dialog
                        .description(h.p.class("krak-dialog-description"))
                        .children(description),
                  ),
                close,
                children,
              ),
          ),
        ),
      );
    },
  });
};
