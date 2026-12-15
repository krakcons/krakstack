import * as Kubernetes from "@alchemy.run/kubernetes";
import { Keel } from "@/lib/providers/keel";
import * as Alchemy from "alchemy";
import { Effect } from "effect";

export default Alchemy.Stack(
  "ImageUpdates",
  {
    providers: Kubernetes.providers(),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    return yield* Keel("Keel", {
      cluster: Kubernetes.KubeConfig({ context: "desktop-02" }),
      releaseName: "keel",
      namespace: "keel",
      createNamespace: true,
      values: {
        helmProvider: { enabled: false },
        polling: { enabled: true, defaultSchedule: "@every 2m" },
        service: { enabled: false },
      },
    });
  }),
);
