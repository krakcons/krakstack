import * as Kubernetes from "@alchemy.run/kubernetes";
import { MetricsServer } from "@krak-stack/registry/providers/metrics-server";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "ResourceMetrics",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  MetricsServer("MetricsServer", {
    cluster: Kubernetes.KubeConfig(),
    namespace: "kube-system",
  }),
);
