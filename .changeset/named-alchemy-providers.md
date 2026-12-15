---
"@krak-stack/registry": patch
---

Add named Alchemy providers for cert-manager, ClickHouse, Gateway API, Grafana, KubeAI, Metrics Server, OpenTelemetry, Percona, and Traefik. Generated bindings preserve existing resource IDs and accept Alchemy outputs for chart ordering and custom manifests.

Include upstream descriptions as JSDoc on generated Helm values and Kubernetes custom-resource types, including nested fields.

Use the documented type names (for example, `OperatorValues`) in type positions. The `*Schema` names now export validators only.

Add a `CertManagerV1212` chart binding for consumers pinned to cert-manager `v1.21.2` without changing the existing `v1.21.0` binding.

Show constructor descriptions and preserve property hover docs for plain Helm values and Kubernetes specs passed inline. Alchemy Outputs remain supported.
