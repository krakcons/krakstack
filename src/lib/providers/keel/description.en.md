# Keel

Use `Keel` to install the [Keel](https://keel.sh/) image update controller.
The constructor pins the upstream Helm chart to `v1.2.2`.

<!-- service-setup -->

Register `Kubernetes.providers()` on the stack. The example polls the image
registry every two minutes without exposing a webhook service or enabling
updates to Helm releases. To opt a workload into polling, set its
`keel.sh/policy` and `keel.sh/trigger: poll` annotations.

The chart has no CRDs and publishes no Helm values schema.
`KeelValuesSchema` validates the polling settings, Helm provider and service
toggles, and node selector. Other chart options pass through without validation.
See the [upstream values](https://github.com/keel-hq/keel/blob/keel-v1.2.2/chart/keel/values.yaml)
for defaults and the full set of options.
