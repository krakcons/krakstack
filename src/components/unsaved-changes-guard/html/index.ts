import { Effect } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { AlertDialog } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport,
} from "@/components/effectcn/alert-dialog";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  NavigationDecision,
  shouldProtectBeforeUnload,
  unsavedChangesGuardBehaviours,
  unsavedChangesGuardMessages,
  unsavedChangesGuardOptions,
} from "../index";

export { shouldBlockNavigation } from "../index";
export type UnsavedChangesGuardProps =
  typeof unsavedChangesGuardOptions.props.Type;

const ProtectBeforeUnload = Mount.make(
  "ProtectBeforeUnload",
  {},
  (node: HTMLElement) => {
    const window = node.ownerDocument.defaultView;
    if (!window) return Effect.succeed(Component.noop);
    const protect = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    return Effect.acquireRelease(
      Effect.sync(() => window.addEventListener("beforeunload", protect)),
      () =>
        Effect.sync(() => window.removeEventListener("beforeunload", protect)),
    ).pipe(Effect.andThen(Effect.never));
  },
);

/** The router suspends and resolves its own transition; this view only asks for a decision. */
export const UnsavedChangesGuard = Html.component({
  ...unsavedChangesGuardOptions,
  reads: { locale: krakstackLocaleRead },
}).make({
  ...unsavedChangesGuardBehaviours,
  view: (h) => {
    const { transitionId, className, locale, messages } = h.props;
    const copy = unsavedChangesGuardMessages(
      locale ?? h.reads.locale?.locale ?? "en",
      messages,
    );
    return h.div(
      shouldProtectBeforeUnload(h.props) &&
        h.span.attr("hidden", "").onMount(ProtectBeforeUnload({})),
      AlertDialog(h, {
        props: { open: transitionId !== undefined },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () =>
            transitionId === undefined
              ? undefined
              : NavigationDecision.Stay({ transitionId }),
          Settled: () => undefined,
        },
        view: (dialog) =>
          h.div(
            dialog.portal(h.div)?.children(
              AlertDialogBackdrop(h, dialog),
              AlertDialogViewport(h, dialog).children(
                AlertDialogPopup(h, dialog, { class: className })
                  .attr("data-component", "unsaved-changes-guard")
                  .children(
                    AlertDialogHeader(h).children(
                      AlertDialogTitle(h, dialog).children(copy.title),
                      AlertDialogDescription(h, dialog).children(
                        copy.description,
                      ),
                    ),
                    AlertDialogFooter(h).children(
                      dialog
                        .initialFocus(
                          dialog.close(
                            h.button.class(
                              buttonVariants({ variant: "outline" }),
                            ),
                          ),
                        )
                        .children(copy.stay),
                      Button(h, {
                        variant: "destructive",
                        props: { type: "button" },
                        onPress:
                          transitionId === undefined
                            ? undefined
                            : NavigationDecision.Proceed({ transitionId }),
                      }).children(copy.leave),
                    ),
                  ),
              ),
            ),
          ),
      }),
    );
  },
});
