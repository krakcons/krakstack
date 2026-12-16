# OpenTelemetry

Use `OpenTelemetryGateway` to deploy a standalone Collector from chart `0.165.0`. The example uses deployment mode. Set the collector’s `config` for your receivers, pipelines, and exporters before sending production telemetry.

<!-- service-setup -->

To manage collectors as custom resources instead, install `OpenTelemetryOperator` (chart `0.124.1`) and declare an `OpenTelemetryCollector` (`v1beta1`) after its CRD is available. Use `OpenTelemetryCollectorV1alpha1` only if your cluster serves that version and you need its spec. Check the operator chart’s admission webhook certificate settings before installing it.

These bindings deploy infrastructure; the [OpenTelemetry service](/docs/service-opentelemetry) configures telemetry in an application. See the [generated reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/opentelemetry/reference.generated.md) for chart values and collector fields.
