---
"@krak-stack/registry": patch
---

Move `WebhookDeliveryTable` to `@krak-stack/registry/webhooks/react` and `@krak-stack/registry/webhooks/html`. The existing `@krak-stack/registry/webhooks/client` React import remains available. Replace the standalone delivery-table source installs and package imports with the Webhooks exports.
