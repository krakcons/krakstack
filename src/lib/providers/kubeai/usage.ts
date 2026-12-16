import * as Kubernetes from "@alchemy.run/kubernetes";
import { KubeAi } from "@krak-stack/registry/providers/kubeai";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "Inference",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  KubeAi("KubeAI", {
    cluster: Kubernetes.KubeConfig(),
    namespace: "kubeai",
    createNamespace: true,
    includeCrds: true,
  }),
);
