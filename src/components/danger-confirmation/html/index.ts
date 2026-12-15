import { Html } from "effect/ui/html";
import { AlertDialog } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { Input } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport,
} from "@/components/effectcn/alert-dialog";
import { resolveDangerConfirmationClasses } from "../classes";
import {
  DangerConfirmationMessage as Message,
  dangerConfirmationBehaviours,
  dangerConfirmationOptions,
  getDangerConfirmationMessages,
  matchesConfirmation,
} from "../index";
import { DangerConfirmationHtmlProps } from "../schema";

export { RunConfirmation } from "../index";

const Definition = Html.component({
  ...dangerConfirmationOptions,
  props: DangerConfirmationHtmlProps,
  reads: { localeConfig: krakstackLocaleRead },
});

/** Confirmation is a UI safeguard, never an authorization boundary. */
export const DangerConfirmation = Definition.make({
  ...dangerConfirmationBehaviours,
  view: (h, model) => {
    const dangerConfirmationClasses = resolveDangerConfirmationClasses(
      h.props.classes,
    );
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
            AlertDialogBackdrop(h, dialog),
            AlertDialogViewport(h, dialog).children(
              AlertDialogPopup(h, dialog, { class: className }).children(
                AlertDialogHeader(h).children(
                  AlertDialogTitle(h, dialog).children(title),
                  AlertDialogDescription(h, dialog).children(description),
                ),
                confirmation !== undefined &&
                  h.div
                    .class(dangerConfirmationClasses.confirmationField)
                    .children(
                      h.label
                        .class("text-sm font-medium")
                        .attr("for", inputId)
                        .children(copy.typeToConfirm),
                      h.code
                        .class("break-all")
                        .attr("id", phraseId)
                        .children(confirmation),
                      Input(h, {
                        props: { value: model.text, disabled: pending },
                        onUpdate: ({ value }) =>
                          Message.Edited({ text: value }),
                      }).attrs({
                        id: inputId,
                        "aria-describedby": phraseId,
                        autocomplete: "off",
                        spellcheck: "false",
                      }),
                    ),
                model.status === "failed" &&
                  h.p
                    .class("text-destructive")
                    .attr("role", "status")
                    .children(copy.error),
                AlertDialogFooter(h).children(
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
