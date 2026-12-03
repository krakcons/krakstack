import type { Html } from "effect/ui/html";
import { PresenceTransition } from "@krak-stack/registry/presence-transition/html";

export const details = <Msg>(h: Html.H<Msg>, open: boolean) =>
  PresenceTransition(h, {
    props: { open, duration: 180 },
    slots: { content: h.p("Additional details") },
  });
