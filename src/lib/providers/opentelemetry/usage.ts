import * as Kubernetes from "@alchemy.run/kubernetes";
import { OpenTelemetryGateway } from "@krak-stack/registry/providers/opentelemetry";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "Telemetry",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  OpenTelemetryGateway("Collector", {
    cluster: Kubernetes.KubeConfig(),
    namespace: "observability",
    createNamespace: true,
    values: { mode: "deployment" },
  }),
);
