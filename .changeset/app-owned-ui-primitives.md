---
"@krak-stack/registry": patch
---

Use the consumer's shadcn and Effect 4.2-compatible effectcn primitives instead of bundling or installing them. Supply the primitives used by your features at `@/components/ui` or `@/components/effectcn` and configure your bundler to resolve those aliases from npm UI imports.

The `@krak-stack/select` installer item has been removed. Existing installed copies can remain in place. The legacy npm `select` and `effectcn/form` exports remain available for compatibility.
