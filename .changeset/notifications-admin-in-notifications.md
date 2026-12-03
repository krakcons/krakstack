---
"@krak-stack/notifications": patch
---

Ship the optional React administration components and client helpers with Notifications. Import views from `@krak-stack/notifications/admin/<feature>/react` and helpers from `/admin/atoms` or `/admin/hooks`. Backend entry points do not load React.

The admin views use the registry's React renderer entry points. The inbox client re-exports the same Notification Menu that registry consumers use.
