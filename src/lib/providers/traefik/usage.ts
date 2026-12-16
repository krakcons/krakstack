import * as Kubernetes from "@alchemy.run/kubernetes";
import { Traefik } from "@krak-stack/registry/providers/traefik";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "Ingress",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  Traefik("Traefik", {
    cluster: Kubernetes.KubeConfig(),
    namespace: "traefik",
    createNamespace: true,
    includeCrds: true,
    values: { service: { type: "ClusterIP" } },
  }),
);
