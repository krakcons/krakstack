import * as Kubernetes from "@alchemy.run/kubernetes";
import { BunServices } from "@effect/platform-bun";
import { expect, it } from "@effect/vitest";
import * as Alchemy from "alchemy";
import { Effect } from "effect";
import { CertManager, CertManagerV1212 } from "./index";

it.effect(
  "keeps both cert-manager chart pins and passes release settings through",
  () =>
    Effect.gen(function* () {
      const { output } = yield* Alchemy.Stack(
        "CertManagerProviderTest",
        { providers: Kubernetes.providers(), state: Alchemy.inMemoryState() },
        Effect.gen(function* () {
          const cluster = Kubernetes.KubeConfig({ context: "test" });
          const existing = yield* CertManager("Existing", { cluster });
          const nixconf = yield* CertManagerV1212("CertManager", {
            cluster,
            releaseName: "cert-manager",
            namespace: "cert-manager",
            createNamespace: true,
            values: { crds: { enabled: true } },
          });
          return { existing, nixconf };
        }),
      ).pipe(
        Effect.provideService(Alchemy.Stage, "test"),
        Effect.provideService(Alchemy.AlchemyContext, {
          dotAlchemy: "tmp",
          dev: false,
          adopt: false,
        }),
        Effect.provide(BunServices.layer),
        Effect.scoped,
      );

      expect(output.existing.Props.version).toBe("v1.21.0");
      expect(output.nixconf.Props).toMatchObject({
        chart: "cert-manager",
        repo: "https://charts.jetstack.io",
        version: "v1.21.2",
        releaseName: "cert-manager",
        namespace: "cert-manager",
        createNamespace: true,
        values: { crds: { enabled: true } },
      });
    }),
);
