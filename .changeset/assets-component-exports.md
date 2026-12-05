---
"@krak-stack/assets": patch
"@krak-stack/registry": patch
---

Move the React and Effect UI HTML implementations of Asset Input and Asset Table into the Assets package. Both packages build from that source, so existing registry imports and source installs keep working.
