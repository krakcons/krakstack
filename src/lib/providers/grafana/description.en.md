# Grafana

Use `Grafana` to deploy standalone Grafana from OCI chart `12.7.3`. The example uses a cluster-internal Service and does not create public ingress.

<!-- service-setup -->

Grafana does not supply a metrics or log backend. Configure `datasources` to connect your own backends, and configure persistence if edits should survive pod replacement. For a managed admin password, use `admin.existingSecret` instead of putting credentials in Helm values.

This chart does not publish a values schema. See the [pinned chart values](https://github.com/grafana-community/helm-charts/blob/grafana-12.7.3/charts/grafana/values.yaml) for supported options.
