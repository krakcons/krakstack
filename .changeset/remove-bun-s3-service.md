---
"@krak-stack/registry": patch
---

Remove the Bun-only `service-s3` registry item and its npm exports (`/service-s3` and `/service-s3/schema`). Use your host application's storage client instead. Assets continues to use Distilled Cloud's S3 client.
