import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Component, View } from "effect/ui";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { React } from "@/lib/effect-ui-adapter/react";
import { trackingNoticeClasses as classes } from "../classes";
import {
  browserPreferences,
  trackingNoticeBehaviours,
  trackingNoticeMessages,
  trackingNoticeOptions,
  trackingNoticeStatus,
  TrackingNoticeMessage as Message,
  type TrackingNoticePreferenceStore,
} from "../index";
import type { TrackingNoticeProps } from "../schema";

export type { TrackingNoticeMessages } from "../schema";
export type { TrackingNoticePreferenceStore } from "../index";

const makeTrackingNoticeModel = (preferences: TrackingNoticePreferenceStore) =>
  Component.define(trackingNoticeOptions).make({
    ...trackingNoticeBehaviours(preferences),
    view: () => View.text(""),
  });

const bindableTrackingNoticeModel = (
  initial: TrackingNoticePreferenceStore,
) => {
  let current = initial;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  return {
    component: makeTrackingNoticeModel({
      subscribe: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      getSnapshot: () => current.getSnapshot(),
      save: (choice) => current.save(choice),
    }),
    bind: (preferences: TrackingNoticePreferenceStore) => {
      current = preferences;
      const unsubscribe = current.subscribe(notify);
      notify();
      return unsubscribe;
    },
  };
};

/** Mount once in a persistent footer. English/French defaults follow KrakstackProvider. */
export const TrackingNotice = ({
  messages,
  locale: localeOverride,
  privacyHref,
  preferences = browserPreferences,
}: TrackingNoticeProps & {
  readonly preferences?: TrackingNoticePreferenceStore;
} = {}) => {
  const locale = useKrakstackLocale(localeOverride);
  const labels = trackingNoticeMessages(locale, messages);
  const [modelBinding] = useState(() =>
    bindableTrackingNoticeModel(preferences),
  );
  useLayoutEffect(
    () => modelBinding.bind(preferences),
    [modelBinding, preferences],
  );
  const {
    model: { open, dismissed, failed, snapshot },
    send,
  } = React.useView(modelBinding.component, { locale, messages, privacyHref });
  const save = (choice: "accepted" | "declined") => {
    send(Message.ChoiceRequested({ choice }));
  };
  const actions = (
    <>
      <Button type="button" variant="outline" onClick={() => save("declined")}>
        {labels.decline}
      </Button>
      <Button
        type="button"
        disabled={snapshot === "blocked"}
        onClick={() => save("accepted")}
      >
        {labels.accept}
      </Button>
    </>
  );
  const description = (
    <>
      <p>{labels.description}</p>
      <p className="mt-2">{labels.details}</p>
      <p className="mt-2">{labels.essential}</p>
      {privacyHref ? (
        <a className="mt-2 inline-block underline" href={privacyHref}>
          {labels.privacy}
        </a>
      ) : null}
    </>
  );
  const status = trackingNoticeStatus(snapshot, labels);
  return (
    <>
      <button
        type="button"
        className={classes.trigger}
        onClick={() => send(Message.Opened())}
      >
        {labels.preferences}
      </button>
      {snapshot === "pending" && !dismissed && !open
        ? createPortal(
            <section aria-label={labels.title} className={classes.banner}>
              <button
                type="button"
                aria-label={labels.close}
                className={classes.dismiss}
                onClick={() => send(Message.Dismissed())}
              >
                <XIcon className="size-3.5" />
              </button>
              <div className="min-w-0 flex-1">
                <h2 className="font-medium">{labels.title}</h2>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  {labels.description}{" "}
                  {privacyHref ? (
                    <a className="underline" href={privacyHref}>
                      {labels.learnMore}
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="underline"
                      onClick={() => send(Message.Opened())}
                    >
                      {labels.learnMore}
                    </button>
                  )}
                </p>
              </div>
              <div className={classes.bannerActions}>{actions}</div>
              {failed ? (
                <p
                  role="alert"
                  className="text-destructive mt-3 text-sm sm:mt-0"
                >
                  {labels.error}
                </p>
              ) : null}
            </section>,
            document.body,
          )
        : null}
      <Dialog
        open={open}
        onOpenChange={(next) =>
          send(next ? Message.Opened() : Message.Closed())
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{labels.title}</DialogTitle>
            <DialogDescription>{status}</DialogDescription>
          </DialogHeader>
          <div className="text-muted-foreground text-sm leading-6">
            {description}
          </div>
          {failed ? (
            <p role="alert" className="text-destructive text-sm">
              {labels.error}
            </p>
          ) : null}
          <DialogFooter>{actions}</DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
