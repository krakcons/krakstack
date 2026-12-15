---
"@krak-stack/registry": patch
---

Use Effect's portable path module when loading documentation.

The `docs/registry` file helpers now return Effects instead of promises. Run them with a layer that provides `FileSystem` and `Path`, such as `NodeServices.layer`.
