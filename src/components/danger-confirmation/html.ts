import { Html } from "effect/ui/html";
import { AlertDialog } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  DialogBackdrop,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import {
  DangerConfirmationMessage as Message,
  dangerConfirmationBehaviours,
  dangerConfirmationOptions,
  getDangerConfirmationMessages,
  matchesConfirmation,
} from "./index";
import { DangerConfirmationHtmlProps } from "./schema";

export { RunConfirmation } from "./index";

const Definition = Html.component({
  ...dangerConfirmationOptions,
  props: DangerConfirmationHtmlProps,
  reads: { localeConfig: krakstackLocaleRead },
});

/** Confirmation is a UI safeguard, never an authorization boundary. */
export const DangerConfirmation = Definition.make({
  ...dangerConfirmationBehaviours,
  view: (h, model) => {
    const {
      className,
      confirmation,
      description,
      locale,
      messages,
      title,
      triggerLabel,
    } = h.props;
    const copy = getDangerConfirmationMessages(
      locale ?? h.reads.localeConfig?.locale,
      messages,
    );
    const pending = model.status === "pending";
    const inputId = h.id("confirmation");
    const phraseId = h.id("phrase");
    return AlertDialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => (pending ? undefined : Message.Dismissed()),
        Settled: () => undefined,
      },
      view: (dialog) =>
        h.div(
          dialog
            .trigger(h.button.class(buttonVariants({ variant: "destructive" })))
            .children(triggerLabel),
          dialog.portal(h.div)?.children(
            DialogBackdrop(h, dialog),
            DialogViewport(h, dialog).children(
              DialogPopup(h, dialog, { class: className }).children(
                DialogHeader(h).children(
                  DialogTitle(h, dialog).children(title),
                  DialogDescription(h, dialog).children(description),
                ),
                confirmation !== undefined &&
                  h.div.class("grid gap-2").children(
                    h.label
                      .class("text-sm font-medium")
                      .attr("for", inputId)
                      .children(copy.typeToConfirm),
                    h.code
                      .class("break-all")
                      .attr("id", phraseId)
                      .children(confirmation),
                    h.input
                      .class(
                        "w-full rounded-md border border-input bg-transparent px-2.5 py-2 outline-ring disabled:opacity-50",
                      )
                      .attrs({
                        id: inputId,
                        "aria-describedby": phraseId,
                        autocomplete: "off",
                        spellcheck: "false",
                      })
                      .value(model.text)
                      .disabled(pending)
                      .on("input", ({ value }) =>
                        Message.Edited({ text: value }),
                      ),
                  ),
                model.status === "failed" &&
                  h.p
                    .class("text-destructive")
                    .attr("role", "status")
                    .children(copy.error),
                h.div.class("flex flex-wrap justify-end gap-2").children(
                  dialog
                    .initialFocus(
                      dialog.close(
                        h.button
                          .class(buttonVariants({ variant: "outline" }))
                          .disabled(pending),
                      ),
                    )
                    .children(copy.cancel),
                  Button(h, {
                    variant: "destructive",
                    loading: pending,
                    props: {
                      type: "button",
                      disabled: !matchesConfirmation(confirmation, model.text),
                    },
                    onPress: Message.Confirmed(),
                  }).children(pending ? copy.pending : copy.confirm),
                ),
              ),
            ),
          ),
        ),
    });
  },
});
