import * as Kubernetes from "@alchemy.run/kubernetes";
import {
  CertManager,
  Issuer,
} from "@krak-stack/registry/providers/cert-manager";
import * as Alchemy from "alchemy";
import { Effect } from "effect";

export default Alchemy.Stack(
  "Certificates",
  { providers: Kubernetes.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const namespace = "cert-manager";
    const certManager = yield* CertManager("CertManager", {
      cluster: Kubernetes.KubeConfig(),
      namespace,
      createNamespace: true,
      values: { crds: { enabled: true } },
    });
    return yield* Issuer("TestIssuer", {
      cluster: certManager.connection,
      metadata: { name: "self-signed-test", namespace },
      spec: { selfSigned: {} },
    });
  }),
);
