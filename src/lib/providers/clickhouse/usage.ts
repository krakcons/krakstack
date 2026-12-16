import * as Kubernetes from "@alchemy.run/kubernetes";
import { ClickHouseOperator } from "@krak-stack/registry/providers/clickhouse";
import * as Alchemy from "alchemy";

export default Alchemy.Stack(
  "ClickHouse",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  ClickHouseOperator("ClickHouseOperator", {
    cluster: Kubernetes.KubeConfig(),
    namespace: "clickhouse-system",
    createNamespace: true,
    includeCrds: true,
  }),
);
