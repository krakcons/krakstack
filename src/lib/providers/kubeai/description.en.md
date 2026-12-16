# KubeAI

Use `KubeAi` to install the controller from chart `0.23.4`. This example installs the controller and its CRDs without deploying a model.

<!-- service-setup -->

Once the controller is installed, declare an individual model with `Model`, or use `KubeAiModels` to install models with the separate `models` chart, also pinned to `0.23.4`. Do not manage the same Kubernetes `Model` with both. Choose a resource profile your cluster can schedule.

Neither chart publishes a values schema. For a standalone `Model`, use `ModelSpec` for typing and `ModelSpecSchema` to validate concrete specs. See the [generated reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/kubeai/reference.generated.md).
