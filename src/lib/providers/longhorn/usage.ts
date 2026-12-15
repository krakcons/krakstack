import * as Kubernetes from "@alchemy.run/kubernetes";
import { Longhorn, RecurringJob } from "@/lib/providers/longhorn";
import * as Alchemy from "alchemy";
import { Effect } from "effect";

export default Alchemy.Stack(
  "Storage",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const namespace = "longhorn-system";
    const longhorn = yield* Longhorn("Longhorn", {
      cluster: Kubernetes.KubeConfig({ context: "desktop-02" }),
      releaseName: "longhorn",
      namespace,
      createNamespace: true,
      values: { persistence: { defaultClass: false, reclaimPolicy: "Retain" } },
    }).pipe(Alchemy.RemovalPolicy.retain(true));

    return yield* RecurringJob("AppConfigDaily", {
      cluster: longhorn.connection,
      metadata: { name: "app-config-daily", namespace },
      spec: {
        name: "app-config-daily",
        task: "backup",
        cron: "0 6 * * *",
        retain: 7,
        concurrency: 1,
        groups: ["app-config"],
      },
    });
  }),
);
