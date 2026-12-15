import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { TrackingNotice } from "@krak-stack/registry/tracking-notice/html";

export const Footer = Html.component({
  name: "Footer",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.footer.children(
      TrackingNotice(h, { props: { privacyHref: "/privacy" } }),
    ),
});
