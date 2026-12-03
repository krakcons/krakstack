import { TrackingNotice } from "@krak-stack/registry/tracking-notice/react";

// Mount once so visitors can reopen their preferences on any page.
export const SiteFooter = () => (
  <footer>
    <TrackingNotice privacyHref="/privacy" />
  </footer>
);
