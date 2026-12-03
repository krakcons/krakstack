---
slug: support-dialog
path: /docs/support-dialog
title: Support
description: Collect bug reports and support requests without coupling the UI to a delivery service.
order: 4
locale: en
section: components
type: reference
createdAt: "2026-11-23"
updatedAt: "2026-11-26"
---

# Support

Render `SupportPage` in your support route for a page heading, description, and inline form. Use `SupportForm` on its own if you need a custom layout. Users can choose files or paste up to three PNG, JPEG, or WebP screenshots of up to 5 MiB each. Your app decides how to send the request.

```tsx
import { SupportPage } from "@/components/support";

<SupportPage
  defaultReplyEmail={user?.email}
  supportEmail="support@krakconsultants.com"
  onSubmit={sendSupportRequest}
/>;
```

The npm entry points are `@krak-stack/registry/support/react` and `@krak-stack/registry/support/html`. The reply email is optional: users can add, edit, or clear it. Set `askForReplyEmail` to require it or `askForReplyEmail={false}` to hide it. `supportEmail` adds a direct email link below the form; it does not set the submission destination.

English and French messages are built in. The form follows `KrakstackProvider` unless you pass `locale`. To customize strings, pass overrides keyed by locale, for example `messages={{ en: { title: "Contact support" } }}`.

## Share props across support components

Define a shared object with `satisfies SupportFormProps` so the page, inline form, and dialog use the same copy, contact link, and submission handler. Put it in a shared module if the components live on different routes.

```tsx
import {
  SupportDialog,
  SupportForm,
  SupportPage,
  type SupportFormProps,
} from "@krak-stack/registry/support/react";

const supportProps = {
  supportEmail: "support@krakconsultants.com",
  onSubmit: sendSupportRequest,
  messages: {
    en: { title: "Contact support" },
    fr: { title: "Contacter le soutien" },
  },
} satisfies SupportFormProps;

// Use one of these in each location.
<SupportPage {...supportProps} />;
<SupportForm {...supportProps} />;
<SupportDialog {...supportProps} />;
```

Spread the shared props first, then pass values that depend on the current context. For example, pass `defaultReplyEmail={user?.email}` where you have a signed-in user, and pass `errorDetails` only when opening feedback from an error page. `trigger` is specific to `SupportDialog`.

## Feedback on an error page

Use the existing `SupportDialog` wrapper with `ErrorComponent`'s `renderFeedback` prop. The checkbox includes the same report the error page offers to copy. Users can uncheck it to leave the report out.

```tsx
import { SupportDialog } from "@/components/support";
import { Button } from "@/components/ui/button";
import { ErrorComponent } from "@/components/ui/error-component";

<ErrorComponent
  {...errorProps}
  renderFeedback={(errorDetails) => (
    <SupportDialog
      {...supportProps}
      trigger={<Button variant="outline">Feedback</Button>}
      errorDetails={errorDetails}
    />
  )}
/>;
```

## Handle submission

`onSubmit` receives `{ message, attachments, replyEmail?, errorDetails? }`, where `attachments` is a list of `File` objects. Resolve when the request has been accepted, or throw to retain the draft for retry. Treat the optional reply address as user input, not proof of identity.

Use multipart form data to send files to your server. Apply request and upload limits on the server, use `SupportRequestSchema` to validate the parsed payload, and verify image contents rather than trusting the declared MIME type. Keep credentials and destination selection on the server, and don't include request contents in telemetry. Pass only diagnostics suitable for sharing.
