import * as Kubernetes from "@alchemy.run/kubernetes";
import * as CNPG from "@/lib/provider-cnpg";
import * as Alchemy from "alchemy";
import { Effect } from "effect";

export default Alchemy.Stack(
  "LifePlannerDatabases",
  {
    providers: Kubernetes.providers(),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const cluster = Kubernetes.KubeConfig({ context: "desktop-02" });
    const target = { name: "postgres-prod", namespace: "postgres-system" };
    const role = yield* CNPG.DatabaseRole("DatabaseRole", {
      cluster,
      target,
      name: "life_planner",
      login: true,
      passwordSecret: "planner-db-role",
    });

    return yield* CNPG.Database("Database", {
      cluster,
      target,
      name: "life_planner",
      owner: role.roleName,
    });
  }),
);
