---
"@krak-stack/assets": patch
---

Re-export Distilled S3's `Credentials` and `Endpoint` services as `S3Credentials` and `S3Endpoint` so apps can supply their own layers without installing a Distilled Cloud package directly. Assets layer options can override `S3_BUCKET` with `bucket`.
