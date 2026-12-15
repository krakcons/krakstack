# Helm-backed providers

Keep each provider’s docs, registry item, and generated files in its own
directory. `schemas.generated.ts` exports Effect Schema validators, and
`types.generated.ts` exports the public types with upstream JSDoc. Import
`OperatorValues` for the type and `OperatorValuesSchema` for validation.
Both are generated from the same schema representation, and
`resources.generated.ts` supplies the Alchemy constructors.
`reference.generated.md` lists upstream fields, descriptions and defaults.

Add the chart repository, exact chart version, upstream source link, exported
values type, and constructor name to [`helm-types.ts`](helm-types.ts).
Set `includeCrds: true` there for charts that own the upstream CRDs, not
charts that bundle copies from dependencies.
Then run `bun run helm:types` with Helm and `tar` installed. Commit the output.
`bun run helm:types:check` regenerates in memory and fails on drift without
rewriting files; the registry CI runs it. Consumers do not need Helm or chart
repository access to type-check.

- **Chart values** come from `values.schema.json`. A required field supplied by
  `values.yaml` is optional to callers. Where upstream leaves the shape open
  or publishes no schema, the generated types cannot describe those values.
  A chart without an upstream schema can opt into a partial
  `fallbackValuesSchema`; keep it open to other chart options.
- **CRD types** come from the rendered `CustomResourceDefinition` objects.
  Rendering includes chart templates and the `crds/` directory. The generator
  covers every served API version and emits `spec` and `status` types where
  present. The storage version uses the bare kind name; other served versions
  get a suffix. Writable fields outside `spec` go in `fields` and are placed
  at the manifest root. If a CRD has neither `spec` nor writable fields, its
  binding is a lookup that returns an Alchemy resource reference, not the raw status.

The constructors preserve the caller’s Alchemy ID. Chart constructors fix the
chart version, while CRD constructors accept `{ cluster, metadata, spec }`
and set the group, version, and kind. Alchemy inputs and outputs are supported.
Use `Schema.decodeUnknownEffect` to validate concrete values, not unresolved
Alchemy outputs. For CRD specs, pass `{ onExcessProperty: "error" }` to reject
unknown fields instead of silently dropping them. Spec schemas accept input
before Kubernetes defaulting; they do not fill in omitted fields. Helm still
validates after merging chart defaults, and Kubernetes still enforces CEL and
admission rules. The generated API describes the pinned charts.
