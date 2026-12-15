---
"@krak-stack/registry": patch
---

Remove the standalone `service-file-extraction` registry item and npm exports. Web Fetch now calls Xberg directly; remove `Layer.provide(FileExtractionService.layer)` from your toolkit setup and continue providing an Effect HTTP client.
