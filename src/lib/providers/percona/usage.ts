import * as Kubernetes from "@alchemy.run/kubernetes";
import { PerconaOperator } from "@krak-stack/registry/providers/percona";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "MySQLOperator",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  PerconaOperator("PerconaOperator", {
    cluster: Kubernetes.KubeConfig(),
    namespace: "percona",
    createNamespace: true,
    includeCrds: true,
  }),
);
