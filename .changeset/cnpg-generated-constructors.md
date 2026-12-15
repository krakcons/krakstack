---
"@krak-stack/registry": patch
---

Replace the CNPG convenience wrappers with generated constructors. Custom resources now take `cluster`, `metadata`, and `spec`; the Helm constructors pin their generated chart versions and take native Helm options. Preserve existing names and Helm options when migrating.

Import CNPG from `@krak-stack/registry/providers/cnpg` instead of `@krak-stack/registry/provider-cnpg`. The shadcn item remains `@krak-stack/provider-cnpg`.
