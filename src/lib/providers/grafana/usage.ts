import * as Kubernetes from "@alchemy.run/kubernetes";
import { Grafana } from "@krak-stack/registry/providers/grafana";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "Dashboards",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  Grafana("Grafana", {
    cluster: Kubernetes.KubeConfig(),
    namespace: "monitoring",
    createNamespace: true,
    values: { service: { type: "ClusterIP" }, ingress: { enabled: false } },
  }),
);
