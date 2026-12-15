import { Html } from "effect/ui/html";
import { Dialog } from "effect/ui/kit";
import { Button } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogCloseIcon,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { X } from "@/lib/lucide-effect";
import { trackingNoticeClasses as classes } from "../classes";
import {
  browserPreferences,
  trackingNoticeBehaviours,
  TrackingNoticeMessage as Message,
  trackingNoticeMessages,
  trackingNoticeOptions,
  trackingNoticeStatus,
  type TrackingNoticePreferenceStore,
} from "../index";

export type { TrackingNoticeMessages, TrackingNoticeProps } from "../schema";

export const makeTrackingNotice = (
  preferences: TrackingNoticePreferenceStore,
) =>
  Html.component({
    ...trackingNoticeOptions,
    reads: { locale: krakstackLocaleRead },
  }).make({
    ...trackingNoticeBehaviours(preferences),
    view: (h, { open, dismissed, failed, snapshot }) => {
      const { privacyHref, messages } = h.props;
      const copy = trackingNoticeMessages(
        h.props.locale ?? h.reads.locale?.locale ?? "en",
        messages,
      );
      const actions = () => [
        Button(h, {
          variant: "outline",
          onPress: Message.ChoiceRequested({ choice: "declined" }),
        }).children(copy.decline),
        Button(h, {
          props: { disabled: snapshot === "blocked" },
          onPress: Message.ChoiceRequested({ choice: "accepted" }),
        }).children(copy.accept),
      ];
      const failure = () =>
        failed &&
        h.p
          .attr("role", "alert")
          .class("text-destructive text-sm")
          .children(copy.error);
      return h.div.class("contents").children(
        snapshot === "pending" &&
          !dismissed &&
          !open &&
          h.section
            .attr("aria-label", copy.title)
            .class(classes.banner)
            .children(
              h.button
                .attr("type", "button")
                .attr("aria-label", copy.close)
                .class(classes.dismiss)
                .on("click", Message.Dismissed())
                .children(X(h, { size: 14 })),
              h.div
                .class("min-w-0 flex-1")
                .children(
                  h.h2.class("font-medium").children(copy.title),
                  h.p
                    .class("text-muted-foreground mt-2 text-sm leading-6")
                    .children(
                      copy.description,
                      " ",
                      privacyHref
                        ? h.a
                            .class("underline")
                            .attr("href", privacyHref)
                            .children(copy.learnMore)
                        : h.button
                            .attr("type", "button")
                            .class("underline")
                            .on("click", Message.Opened())
                            .children(copy.learnMore),
                    ),
                ),
              h.div.class(classes.bannerActions).children(actions()),
              failure(),
            ),
        Dialog(h, {
          props: { open },
          onEmit: {
            RequestedOpen: () => Message.Opened(),
            RequestedClose: () => Message.Closed(),
            Settled: () => undefined,
          },
          view: (dialog) =>
            h.div.class("contents").children(
              dialog
                .trigger(h.button.class(classes.trigger))
                .children(copy.preferences),
              dialog.portal(h.div.class("relative z-50"))?.children(
                DialogBackdrop(h, dialog),
                DialogViewport(h, dialog).children(
                  DialogPopup(h, dialog, {
                    class: "overflow-y-auto",
                  }).children(
                    DialogCloseIcon(h, dialog, { label: copy.close }),
                    DialogHeader(h).children(
                      DialogTitle(h, dialog).children(copy.title),
                      DialogDescription(h, dialog).children(
                        trackingNoticeStatus(snapshot, copy),
                      ),
                    ),
                    h.div
                      .class(
                        "text-muted-foreground space-y-2 text-sm leading-6",
                      )
                      .children(
                        h.p.children(copy.description),
                        h.p.children(copy.details),
                        h.p.children(copy.essential),
                        !!privacyHref &&
                          h.a
                            .class("inline-block underline")
                            .attr("href", privacyHref)
                            .children(copy.privacy),
                      ),
                    failure(),
                    h.div
                      .class("flex flex-wrap justify-end gap-2")
                      .children(actions()),
                  ),
                ),
              ),
            ),
        }),
      );
    },
  });

export const TrackingNotice = makeTrackingNotice(browserPreferences);
