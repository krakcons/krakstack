# Metrics Server

Use `MetricsServer` to install chart `3.13.1`. It exposes recent CPU and memory usage for `kubectl top` and resource-based autoscaling. It does not store historical metrics.

<!-- service-setup -->

Check whether your Kubernetes distribution already provides Metrics Server before installing it. After deployment, run `kubectl top nodes` to verify that the resource metrics API is responding. The example leaves kubelet TLS verification enabled.

The chart has no custom resource bindings and does not publish a values schema. See the [pinned chart values](https://github.com/kubernetes-sigs/metrics-server/blob/metrics-server-helm-chart-3.13.1/charts/metrics-server/values.yaml) for configuration options.
