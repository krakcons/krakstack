import * as Kubernetes from "@alchemy.run/kubernetes";
import { HTTPRoute } from "@krak-stack/registry/providers/gateway-api";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "WebRouting",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  HTTPRoute("WebRoute", {
    cluster: Kubernetes.KubeConfig(),
    metadata: { name: "web", namespace: "apps" },
    spec: {
      parentRefs: [{ name: "public" }],
      rules: [{ backendRefs: [{ name: "web", port: 8080 }] }],
    },
  }),
);
