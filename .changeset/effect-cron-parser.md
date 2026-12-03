---
"@krak-stack/registry": patch
---

Rename Cron Expression Editor to Cron Input. Use the `CronInput` export from `@krak-stack/registry/cron-input/react` or `@krak-stack/registry/cron-input/html`, and `@krak-stack/cron-input` or `@krak-stack/cron-input-html` for shadcn installs. The docs moved to `/docs/cron-input`. Both renderers use Effect's built-in `Cron` module. The input still accepts five fields, but previews now follow Effect's cron semantics. Check schedules that combine wildcard steps in one day field with a restricted other day field, or use `cron-parser` extensions such as `L` and `#`.
