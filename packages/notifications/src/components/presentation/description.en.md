# Presentation provider

Wrap delivery or operations views with `NotificationPresentationProvider` to supply a table renderer or display readable references instead of record IDs. The preview shows a contact reference rendered as a name. Resolve names from data the host is already authorized to read; the provider does not fetch records or grant access.

## Dependencies

Uses the table contract from `@krak-stack/registry`.
