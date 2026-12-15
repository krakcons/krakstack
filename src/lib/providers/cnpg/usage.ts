import * as Kubernetes from "@alchemy.run/kubernetes";
import * as CNPG from "@/lib/providers/cnpg";
import * as Alchemy from "alchemy";
import * as Output from "alchemy/Output";
import { Effect } from "effect";

export default Alchemy.Stack(
  "LifePlannerDatabases",
  {
    providers: Kubernetes.providers(),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const cluster = Kubernetes.KubeConfig({ context: "desktop-02" });
    const namespace = "postgres-system";
    const postgres = { name: "postgres-prod" };
    const sqlName = "life_planner";
    const role = yield* CNPG.DatabaseRole("DatabaseRole", {
      cluster,
      metadata: { name: "life-planner-role", namespace },
      spec: {
        cluster: postgres,
        name: sqlName,
        login: true,
        passwordSecret: { name: "planner-db-role" },
      },
    });

    return yield* CNPG.Database("Database", {
      cluster,
      metadata: { name: "life-planner-db", namespace },
      spec: {
        cluster: postgres,
        name: "life_planner",
        owner: Output.map(role.name, () => sqlName),
      },
    });
  }),
);
